// Treino de uma frase: ouvir, cantar e receber a correção nota por nota.
import { corrigir } from '../dsp.js';
import { escolherTom, musica, ondeFica, texto } from '../musicas.js';
import { vozConfiavel } from '../confianca.js';
import { abrir, ATRASO, FALTA_MIC, lerArquivo, temMicrofone } from '../ouvido.js';
import { acordar, agora, cantar, clique, Relogio } from '../som.js';
import { $, falar, html, peca, repetir } from './base.js';
import { Faixa, oitavaDe } from './faixa.js';

/** props: { graus: [0, 2, 4], silabas: ['dó', ...], dur, bpm } ou { musica: 'perto', linha: 0 } */
export function notasDaFrase(props, dados) {
  if (props.musica) {
    const m = musica(props.musica), l = m.linhas[props.linha], tom = escolherTom(m, dados.voz, dados.capo);
    return { bpm: props.bpm ?? m.bpm, titulo: texto(l), notas: l.notas.map(n => ({ midi: tom.tonica + n.grau, b: n.b - l.inicio, dur: n.dur, silaba: n.silaba, espaco: n.espaco })) };
  }
  const base = Math.round((dados.voz.min + dados.voz.max) / 2) - 4; let b = 0;
  return { bpm: props.bpm ?? 72, titulo: '', notas: props.graus.map((g, i) => { const dur = props.duracoes?.[i] ?? 1, n = { midi: base + g, b, dur, silaba: props.silabas[i % props.silabas.length] }; b += dur; return n; }) };
}
export const conselho = (n, onde) => !n || n.estado === 'certa' ? '' : n.estado === 'muda' ? `Não ouvi ${onde}. Cante com um pouco mais de volume.`
  : `Em ${onde} você ficou ${Math.abs(n.cents) < 75 ? 'um pouco' : Math.abs(n.cents) < 150 ? 'perto de meio tom' : 'bem'} ${n.cents > 0 ? 'acima. Desça' : 'abaixo. Suba'} a voz.`;

export default function frase(el, props, app) {
  const f = notasDaFrase(props, app.dados);
  let bpm = f.bpm, relogio = null, ouvido = null, gravador = null, parar = null, quadro = 0, som = null;
  const emSeg = () => f.notas.map(n => ({ midi: n.midi, inicio: n.b * 60 / bpm, fim: (n.b + n.dur) * 60 / bpm, silaba: n.silaba }));
  const total = f.notas.at(-1).b + f.notas.at(-1).dur;
  peca(el, html`<div class="frase">${f.titulo && !props.semTitulo ? html`<p class="verso">${f.titulo}</p>` : ''}<canvas role="img" aria-label="Altura de cada nota da frase"></canvas>
    <p class="ordem" aria-live="polite">Ouça primeiro. Depois cante sozinho.</p>
    <div class="botoes lado"><button data-t="ouvir">Ouvir</button><button class="principal" data-t="cantar">Cantar e corrigir</button></div>
    <div class="depois" hidden><button data-t="minha">Ouvir minha voz</button></div>
    <details><summary>Mais opções</summary><div class="ritmo"><button data-t="menos" aria-label="Mais devagar">−</button><p><b>${bpm}</b> de velocidade</p><button data-t="mais" aria-label="Mais rápido">+</button></div>
      <label class="arquivo botao">Corrigir um áudio gravado<input type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg,.webm"></label>
      <p class="nota">Grave só esta frase no gravador do celular e escolha o arquivo aqui.</p></details></div>`, {
    async ouvir() { desligar(); await acordar(); tocar(false); },
    async cantar(b) {
      if (ouvido) { desligar(); return; } desligar();
      if (!temMicrofone()) throw new Error(FALTA_MIC);
      ouvido = await abrir(); if (!el.isConnected) return desligar();
      b.textContent = 'Parar'; tocar(true);
    },
    minha() { som?.audio.play(); },
    menos: () => mudar(-6), mais: () => mudar(6),
  }, app);
  const fala = t => falar($(el, '.ordem'), t), faixa = new Faixa($(el, 'canvas'), emSeg());
  const mudar = d => { desligar(); bpm = Math.max(40, Math.min(120, bpm + d)); falar($(el, '.ritmo b'), String(bpm)); faixa.trocar(emSeg()); };
  faixa.tela.onclick = async e => { // tocar numa barra faz ouvir aquela nota
    if (relogio) return; const t = (e.offsetX - 10) / (faixa.tela.clientWidth - 20) * total, n = f.notas.find(x => t >= x.b && t < x.b + x.dur); if (n) { await acordar(); cantar(n.midi, agora(), 1); } };
  $(el, 'input[type=file]').onchange = async e => {
    const arquivo = e.target.files[0]; e.target.value = ''; if (!arquivo) return; desligar(); fala('Analisando o áudio…');
    try { mostrar(await lerArquivo(arquivo), true); } catch (erro) { fala(erro.message); }
  };
  function tocar(corrige) {
    const eventos = [], spb = 60 / bpm, voz = [];
    for (let i = -4; i < 0; i++) eventos.push({ b: i, faz: t => clique(t, i === -4) });
    if (corrige) eventos.push({ b: -4, faz: t => cantar(f.notas[0].midi, t, spb * 3, .13) }); // dá a primeira nota
    else for (const n of f.notas) eventos.push({ b: n.b, faz: t => cantar(n.midi, t, n.dur * spb * .95) });
    Object.assign(faixa, { voz, estados: null, oitava: 0 }); $(el, '.depois').hidden = true;
    fala(corrige ? 'Escute a primeira nota…' : 'Acompanhe as sílabas com os olhos.');
    relogio = new Relogio({ bpm, eventos, comeco: -4, fim: total + (corrige ? .8 : .2), aoFim: () => fim(corrige, voz) }).iniciar();
    if (corrige) parar = repetir(() => {
      const t = relogio.batida() * spb - ATRASO;
      if (t < -.25) { if (t > -.9 * spb) fala('Agora você.'); return; }
      gravador ??= ouvido.gravar();
      voz.push({ t, v: ouvido.volume(), midi: ouvido.ler(2048)?.midi ?? null }); faixa.oitava = oitavaDe(voz, faixa.notas);
    });
    const anda = () => { if (!relogio) return; faixa.cursor = Math.max(0, relogio.batida() * spb); faixa.desenhar(); quadro = requestAnimationFrame(anda); };
    anda();
  }
  async function fim(corrige, voz) {
    const g = gravador; gravador = null; desligar();
    if (!corrige) return fala('Agora é sua vez.');
    mostrar(voz, false);
    const url = await g?.parar(); if (url && el.isConnected) { som && URL.revokeObjectURL(som.url); som = { url, audio: new Audio(url) }; $(el, '.depois').hidden = false; }
  }
  function mostrar(voz, livre) {
    const alvo = emSeg(), fe = livre ? { ok: true } : vozConfiavel(alvo, voz), r = corrigir(alvo, voz, { livre });
    let desenho = voz;
    if (livre && r.cantou) { const v = voz.filter(l => l.midi !== null), a = v[0].t, k = alvo.at(-1).fim / Math.max(.1, v.at(-1).t - a); desenho = voz.map(l => ({ t: (l.t - a) * k, midi: l.midi })); }
    Object.assign(faixa, { voz: desenho, estados: r.cantou && fe.ok ? r.notas : null, oitava: r.oitava, cursor: null }); faixa.desenhar();
    if (!fe.ok || !r.cantou) return fala(fe.texto ?? 'Não encontrei voz nesse áudio.');
    const pior = r.notas.map((n, i) => [n, ondeFica(f.notas, i)]).filter(([n]) => n.estado !== 'certa').sort((a, b) => (b[0].estado !== 'muda') - (a[0].estado !== 'muda') || Math.abs(b[0].cents) - Math.abs(a[0].cents))[0];
    const parte = r.acertos / f.notas.length;
    fala(`${r.acertos} de ${f.notas.length} notas afinadas. ${livre && Math.abs(r.oitava - 12 * Math.round(r.oitava / 12)) > .75 ? 'Você cantou em outro tom, e tudo bem: comparei uma nota com a outra. ' : ''}${pior ? conselho(...pior) : 'Tudo no lugar.'}${parte >= .7 && pior ? ' Já está bom para seguir.' : ''}`);
    app.registrar('canto', Math.round(parte * 100)); if (props.musica) app.dados.linhas[`${props.musica}-canto-${props.linha}`] = Math.round(parte * 100);
    app.nota(props.musica ? `canto-${props.musica}-${props.linha}` : 'escala', Math.round(parte * 100));
  }
  function desligar() {
    cancelAnimationFrame(quadro); parar?.(); relogio?.parar(); gravador?.parar(); ouvido?.fechar(); som?.audio.pause();
    relogio = ouvido = parar = gravador = null; faixa.cursor = null;
    if (el.isConnected) { $(el, '[data-t=cantar]').textContent = 'Cantar e corrigir'; faixa.desenhar(); }
  }
  return () => { desligar(); faixa.fechar(); if (som) URL.revokeObjectURL(som.url); };
}
