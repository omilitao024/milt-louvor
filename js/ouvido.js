// O microfone. O som é analisado aqui, no aparelho, e nunca é enviado nem guardado.
import { acharTom, semitons } from './dsp.js';
import { acordar } from './som.js';

let aberto = null, pedidos = 0;
/** No Claude, liberar o microfone recarrega a página. A marca faz o app voltar para a mesma tela. */
export const lugar = {
  atual: () => null,
  marcar() { try { sessionStorage.setItem('milt-lugar', JSON.stringify({ ...lugar.atual(), quando: Date.now() })); } catch { /* sem guarda */ } },
  apagar() { try { sessionStorage.removeItem('milt-lugar'); } catch { /* sem guarda */ } },
  ler() { try { const l = JSON.parse(sessionStorage.getItem('milt-lugar')); lugar.apagar(); return l?.tela && Date.now() - l.quando < 90000 ? l : null; } catch { return null; } },
};
export const temMicrofone = () => !!navigator.mediaDevices?.getUserMedia;
export const FALTA_MIC = 'O microfone não está liberado aqui. Libere nas permissões do navegador e tente de novo. No app do Claude ele não funciona: abra pelo navegador.';

const ERROS = { NotFoundError: 'Nenhum microfone encontrado neste aparelho.', NotReadableError: 'O microfone está ocupado por outro app. Feche a chamada ou o gravador e tente de novo.', AbortError: 'O microfone parou de responder. Tente de novo.' };
/** Muito barulho em volta para confiar na leitura. */
export const BARULHO = .03;

/** Liga o microfone e devolve um ouvido com ler(), acorde(), gravar() e fechar(). */
export async function abrir() {
  if (!temMicrofone()) throw new Error(FALTA_MIC);
  pedidos++;
  try {
    const ctx = await acordar(true);
    lugar.marcar();
    if (!aberto) aberto = (async () => {
      // Sem os filtros de chamada de voz, que apagam o violão e entortam a afinação.
      const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const fonte = ctx.createMediaStreamSource(fluxo), tempo = ctx.createAnalyser(), freq = ctx.createAnalyser();
      tempo.fftSize = 4096; freq.fftSize = 16384; freq.smoothingTimeConstant = 0;
      fonte.connect(tempo); fonte.connect(freq);
      return { fluxo, fonte, tempo, freq, taxa: ctx.sampleRate };
    })();
    const m = await aberto; let vivo = true; lugar.apagar();
    const volumes = [], amostras = new Float32Array(4096), espectro = new Float32Array(m.freq.frequencyBinCount);
    return {
      /** Altura do som agora. A voz usa uma janela curta, para acompanhar notas rápidas. */
      ler(janela = 4096) { m.tempo.getFloatTimeDomainData(amostras); return acharTom(janela === 4096 ? amostras : amostras.subarray(4096 - janela), m.taxa); },
      semitons(desvio = 0) { m.freq.getFloatFrequencyData(espectro); return semitons(espectro, m.taxa, desvio); },
      volume() { m.tempo.getFloatTimeDomainData(amostras); let s = 0; for (const x of amostras) s += x * x; const v = Math.sqrt(s / 4096); volumes.push(v); if (volumes.length > 90) volumes.shift(); return v; },
      /** Barulho de fundo: o nível mais baixo ouvido há pouco. */
      ruido() { return volumes.length < 12 ? 0 : [...volumes].sort((a, b) => a - b)[Math.floor(volumes.length * .1)]; },
      gravar: () => gravar(m.fluxo),
      fechar() {
        if (!vivo) return; vivo = false;
        if (--pedidos === 0) { m.fluxo.getTracks().forEach(t => t.stop()); m.fonte.disconnect(); aberto = null; acordar(false); }
      },
    };
  } catch (erro) {
    pedidos--; if (pedidos <= 0) { aberto = null; pedidos = 0; acordar(false).catch(() => {}); }
    throw new Error(ERROS[erro?.name] ?? FALTA_MIC);
  }
}
/** Grava para a pessoa se ouvir. parar() devolve um endereço temporário, só deste aparelho. */
function gravar(fluxo) {
  if (!window.MediaRecorder) return { parar: async () => null };
  try {
    const r = new MediaRecorder(fluxo), partes = [];
    r.ondataavailable = e => e.data.size && partes.push(e.data);
    r.start();
    return { parar: () => new Promise(ok => {
      if (r.state === 'inactive') return ok(null);
      r.onstop = () => ok(partes.length ? URL.createObjectURL(new Blob(partes, { type: r.mimeType })) : null); r.stop();
    }) };
  } catch { return { parar: async () => null }; }
}
/** Lê um arquivo de áudio e devolve a altura cantada ao longo do tempo. */
export async function lerArquivo(arquivo) {
  const ctx = await acordar(); let audio;
  try { audio = await ctx.decodeAudioData(await arquivo.arrayBuffer()); }
  catch { throw new Error('Não consegui abrir esse áudio. Tente uma gravação em m4a, mp3 ou wav.'); }
  if (audio.duration > 90) throw new Error('A gravação é longa demais. Grave só este trecho.');
  const som = audio.getChannelData(0), leituras = [], passo = Math.floor(audio.sampleRate * .035);
  for (let i = 0, n = 0; i + 2048 < som.length; i += passo) {
    leituras.push({ t: i / audio.sampleRate, midi: acharTom(som.subarray(i, i + 2048), audio.sampleRate, 75, 1000)?.midi ?? null });
    if (++n % 60 === 0) await new Promise(r => setTimeout(r));
  }
  return leituras;
}
/** Quanto tempo o som leva entre a pessoa cantar e a leitura sair. */
export const ATRASO = .09;
