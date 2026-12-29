// Tudo o que sai pelo alto-falante. Nenhum arquivo de áudio: os sons são criados na hora.
import { corda } from './sintese.js';
import { paraFreq } from './dsp.js';
import { ACORDES, notasDe } from './acordes.js';
import { viva } from './pratica.js';

let ctx = null, saida = null;
const cordas = new Map(), soando = new Set();

/** O navegador só libera som depois de um toque: chame dentro do clique. */
export async function acordar(comMicrofone = false) {
  try { if (navigator.audioSession) navigator.audioSession.type = comMicrofone ? 'play-and-record' : 'playback'; } catch { /* só o Safari tem */ }
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    saida = ctx.createDynamicsCompressor();
    saida.threshold.value = -14; saida.ratio.value = 4; saida.connect(ctx.destination);
  }
  if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 800))]);
  return ctx;
}
export const contexto = () => ctx;
export const agora = () => ctx?.currentTime ?? 0;

function ligar(fonte, volume, t) {
  const g = ctx.createGain(); g.gain.value = volume;
  fonte.connect(g).connect(saida); fonte.start(t);
  const item = { fonte, g }; soando.add(item); fonte.onended = () => soando.delete(item);
  return item;
}
export function tocarCorda(midi, t = agora(), volume = .5) {
  if (!cordas.has(midi)) {
    const som = corda(paraFreq(midi), ctx.sampleRate), b = ctx.createBuffer(1, som.length, ctx.sampleRate);
    b.copyToChannel(som, 0); cordas.set(midi, b);
  }
  const f = ctx.createBufferSource(); f.buffer = cordas.get(midi);
  return ligar(f, volume, Math.max(t, agora()));
}
/** Passa a mão nas cordas. Para baixo vai da grossa para a fina. */
export function dedilhar(nome, t = agora(), { capo = 0, sobe = false, volume = .3, espera = .018 } = {}) {
  let notas = notasDe(nome).filter(n => n !== null);
  if (sobe) notas = notas.slice(-4).reverse();
  notas.forEach((n, i) => tocarCorda(n + capo, t + i * espera, volume));
}
export function cordaPorCorda(nome) {
  const t = agora() + .05; ACORDES[nome].casas.forEach((c, i) => c !== null && tocarCorda(notasDe(nome)[i], t + i * .45, .55));
}
/** Voz-guia: um som redondo e sustentado, fácil de imitar. */
export function cantar(midi, t = agora(), duracao = 1, volume = .22) {
  t = Math.max(t, agora());
  const o = ctx.createOscillator(), g = ctx.createGain(), onda = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .45, .22, .08, .04]));
  o.setPeriodicWave(onda); o.frequency.value = paraFreq(midi);
  const fim = t + Math.max(.12, duracao);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .04);
  g.gain.setValueAtTime(1, Math.max(t + .05, fim - .07)); g.gain.linearRampToValueAtTime(0, fim);
  o.connect(g).connect(saida);
  const item = { fonte: o, g }; soando.add(item); o.onended = () => soando.delete(item);
  const v = ctx.createGain(); v.gain.value = volume; g.disconnect(); g.connect(v).connect(saida); item.g = v;
  o.start(t); o.stop(fim + .02);
}
export function clique(t = agora(), forte = false) {
  const o = ctx.createOscillator(), g = ctx.createGain(); t = Math.max(t, agora());
  o.frequency.value = forte ? 1320 : 880;
  g.gain.setValueAtTime(forte ? .3 : .18, t); g.gain.exponentialRampToValueAtTime(.001, t + .06);
  o.connect(g).connect(saida); const item = { fonte: o, g }; soando.add(item); o.onended = () => soando.delete(item);
  o.start(t); o.stop(t + .07);
}
export function calar() {
  if (!ctx) return;
  for (const { fonte, g } of soando) { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, agora(), .02); fonte.stop(agora() + .12); } catch { /* já parou */ } }
  soando.clear();
}

/** Relógio de música: chama cada evento um pouco antes da hora, com o instante exato. */
export class Relogio {
  /** eventos: [{ b, faz(t) }] em batidas; comeco pode ser negativo (contagem de entrada). */
  constructor({ bpm, eventos, comeco = 0, fim, aoFim }) {
    Object.assign(this, { spb: 60 / bpm, fila: [...eventos].sort((a, b) => a.b - b.b).filter(e => e.b >= comeco - 1e-6), comeco, fim, aoFim });
  }
  iniciar() {
    this.t0 = agora() + .12; this.i = 0;
    this.laco = setInterval(() => this.passo(), 30); this.passo();
    return this;
  }
  hora(b) { return this.t0 + (b - this.comeco) * this.spb; }
  /** A batida que está sendo ouvida agora. */
  batida() { return this.comeco + (agora() - (ctx.outputLatency || 0) - this.t0) / this.spb; }
  passo() {
    viva();
    while (this.i < this.fila.length && this.hora(this.fila[this.i].b) < agora() + .16) { const e = this.fila[this.i++]; e.faz(this.hora(e.b)); }
    if (this.batida() >= this.fim) { this.parar(false); this.aoFim?.(); }
  }
  parar(cala = true) { clearInterval(this.laco); this.laco = null; if (cala) calar(); }
}
