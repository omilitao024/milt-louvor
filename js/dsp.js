// O ouvido do app: contas puras, sem tela nem microfone, para poderem ser testadas.
// Alturas são números MIDI (60 = dó central; cada 1 é um semitom, cada 0,01 é um cent).
export const paraFreq = midi => 440 * 2 ** ((midi - 69) / 12);
export const paraMidi = freq => 69 + 12 * Math.log2(freq / 440);
const NOMES = ['dó', 'dó♯', 'ré', 'mi♭', 'mi', 'fá', 'fá♯', 'sol', 'sol♯', 'lá', 'si♭', 'si'];
export const nomeNota = midi => NOMES[((Math.round(midi) % 12) + 12) % 12];
export const mediana = v => { const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };

/** Acha a altura de um som de uma nota só (método de McLeod). Devolve null se não houver nota clara. */
export function acharTom(amostras, taxa, min = 70, max = 1100) {
  const n = amostras.length, maior = Math.min(Math.floor(taxa / min), n >> 1), menor = Math.floor(taxa / max);
  let media = 0, energia = 0;
  for (let i = 0; i < n; i++) media += amostras[i];
  media /= n;
  for (let i = 0; i < n; i++) energia += (amostras[i] - media) ** 2;
  const volume = Math.sqrt(energia / n);
  if (volume < .0035) return null;
  const nsdf = new Float32Array(maior + 2);
  let m = 2 * energia;
  for (let t = 0; t <= maior + 1; t++) {
    let r = 0;
    for (let i = 0; i < n - t; i++) r += (amostras[i] - media) * (amostras[i + t] - media);
    nsdf[t] = m > 0 ? 2 * r / m : 0;
    m -= (amostras[t] - media) ** 2 + (amostras[n - 1 - t] - media) ** 2;
  }
  // Um pico por trecho positivo; vence o primeiro que chega perto do mais alto.
  const picos = [];
  let t = 1;
  while (t <= maior && nsdf[t] > 0) t++;
  while (t <= maior) {
    while (t <= maior && nsdf[t] <= 0) t++;
    let p = 0;
    while (t <= maior && nsdf[t] > 0) { if (nsdf[t] > nsdf[t - 1] && nsdf[t] >= nsdf[t + 1] && (!p || nsdf[t] > nsdf[p])) p = t; t++; }
    if (p >= menor) picos.push(p);
  }
  if (!picos.length) return null;
  const teto = Math.max(...picos.map(p => nsdf[p]));
  if (teto < .8) return null;
  const p = picos.find(q => nsdf[q] >= teto * .9);
  const a = nsdf[p - 1], b = nsdf[p], c = nsdf[p + 1], ajuste = (a - c) / (2 * (a - 2 * b + c) || 1);
  const freq = taxa / (p + ajuste);
  return { freq, midi: paraMidi(freq), clareza: b, volume };
}

/* --- Acordes --- */
const GRAVE = 40, AGUDO = 79; // do mi mais grave do violão até o fim do que interessa

/** Resume um espectro (em dB, como o do navegador) em um valor por semitom. Só picos contam. */
export function semitons(espectro, taxa, desvio = 0) {
  const passo = taxa / 2 / espectro.length, v = new Float32Array(AGUDO - GRAVE + 1);
  const fim = Math.min(espectro.length - 2, Math.ceil(paraFreq(AGUDO + .5 + desvio) / passo));
  let forte = -Infinity;
  for (let i = 2; i <= fim; i++) if (espectro[i] > forte) forte = espectro[i];
  if (!(forte > -75)) return null;
  for (let i = Math.floor(70 / passo); i <= fim; i++) {
    const e = espectro[i];
    if (e < forte - 42 || e < espectro[i - 1] || e < espectro[i + 1]) continue;
    const a = espectro[i - 1], c = espectro[i + 1], pos = i + (a - c) / (2 * (a - 2 * e + c) || 1);
    const m = paraMidi(pos * passo) - desvio, s = Math.round(m) - GRAVE;
    if (s < 0 || s >= v.length || Math.abs(m - Math.round(m)) > .42) continue;
    v[s] = Math.max(v[s], (e - forte + 42) / 42);
  }
  return v;
}
/** O que se espera ouvir de um acorde: cada corda e seus primeiros harmônicos. */
export function modelo(notas) {
  const v = new Float32Array(AGUDO - GRAVE + 1);
  for (const nota of notas) [0, 12, 19, 24, 28].forEach((h, i) => {
    const s = nota + h - GRAVE;
    if (s >= 0 && s < v.length) v[s] = Math.max(v[s], [1, .85, .65, .5, .35][i]);
  });
  return v;
}
function semelhanca(a, b) {
  // Correlação: som onde não devia ter pesa contra, e não só a falta do que devia.
  const n = a.length; let ma = 0, mb = 0, ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
  ma /= n; mb /= n;
  for (let i = 0; i < n; i++) { const x = a[i] - ma, y = b[i] - mb; ab += x * y; aa += x * x; bb += y * y; }
  return ab / (Math.sqrt(aa * bb) || 1);
}
/** Compara o som com os acordes conhecidos. `acordes`: { G: [43, 47, ...], ... } */
export function reconhecer(som, acordes) {
  const lista = Object.entries(acordes).map(([nome, notas]) => ({ nome, nota: semelhanca(som, modelo(notas)) })).sort((a, b) => b.nota - a.nota);
  return { nome: lista[0].nota >= .3 ? lista[0].nome : null, lista };
}

/* --- Correção do canto --- */
/**
 * Compara o que foi cantado com a melodia.
 * alvo: [{ midi, inicio, fim }] em segundos. leituras: [{ t, midi|null }].
 * livre: a gravação não seguiu o relógio nem o tom do app. A melodia é esticada para caber no que foi cantado e
 * deslocada para o tom em que a pessoa cantou; aí o que vale é a distância de uma nota para a outra.
 * A oitava não importa: a pessoa pode cantar uma oitava abaixo ou acima da melodia.
 */
export function corrigir(alvo, leituras, { livre = false } = {}) {
  const vozes = leituras.filter(l => l.midi !== null);
  if (vozes.length < 3) return { notas: alvo.map(() => ({ estado: 'muda', cents: 0 })), oitava: 0, acertos: 0, cantou: false };
  let notas = alvo, peso = 3.2, folga = .16;
  if (livre) {
    const a = vozes[0].t, b = vozes.at(-1).t, x = alvo[0].inicio, k = Math.max(.1, b - a) / (alvo.at(-1).fim - x);
    notas = alvo.map(n => ({ midi: n.midi, inicio: a + (n.inicio - x) * k, fim: a + (n.fim - x) * k }));
    peso = 1.2; folga = .35;
  }
  let melhor = null;
  const centro = 12 * Math.round((mediana(vozes.map(l => l.midi)) - mediana(alvo.map(n => n.midi))) / 12);
  const tons = livre ? Array.from({ length: 25 }, (_, i) => centro + (i % 2 ? (i + 1) / 4 : -i / 4)) : [centro, centro - 12, centro + 12];
  for (const oitava of tons) {
    const caminho = alinhar(notas, leituras, oitava, peso, folga);
    if (!melhor || caminho.custo < melhor.custo - 1e-6) melhor = { ...caminho, oitava };
  }
  if (livre) { // ajuste fino do tom: a nota do meio, entre todas, vira a referência
    const desvios = notas.map((n, i) => melhor.grupos[i].filter(l => l.midi !== null).map(l => l.midi - n.midi - melhor.oitava)).filter(g => g.length > 1).map(mediana);
    if (desvios.length) melhor.oitava += Math.max(-.5, Math.min(.5, mediana(desvios)));
  }
  const saida = notas.map((n, i) => {
    // As pontas da nota são passagem (a voz ainda está chegando), então conta o miolo.
    const dela = melhor.grupos[i].filter(l => l.midi !== null), corte = dela.length >= 6 ? Math.floor(dela.length * .22) : 0;
    const miolo = dela.slice(corte, dela.length - (corte >> 1)).map(l => l.midi - n.midi - melhor.oitava);
    if (miolo.length < 2) return { estado: 'muda', cents: 0 };
    const cents = Math.round(mediana(miolo) * 100), longe = Math.abs(cents);
    return { cents, estado: longe <= 50 ? 'certa' : `${longe <= 120 ? 'quase' : 'fora'}-${cents > 0 ? 'alta' : 'baixa'}` };
  });
  return { notas: saida, oitava: melhor.oitava, acertos: saida.filter(n => n.estado === 'certa').length, cantou: true };
}
/** Divide as leituras entre as notas, em ordem, pelo menor custo (programação dinâmica). */
function alinhar(notas, leituras, oitava, peso, folga) {
  const N = notas.length, F = leituras.length, custo = new Float64Array(N).fill(Infinity), veio = [];
  const local = (l, n) => {
    const fora = Math.max(0, n.inicio - folga - l.t, l.t - n.fim - folga);
    const perto = Math.max(0, n.inicio - l.t, l.t - n.fim);
    return (l.midi === null ? 0 : Math.min(3, Math.abs(l.midi - oitava - n.midi))) + peso * 4 * fora + peso * .8 * perto;
  };
  for (let f = 0; f < F; f++) {
    const antes = Float64Array.from(custo), passo = new Int16Array(N);
    for (let n = 0; n < N; n++) {
      let base = f === 0 ? (n === 0 ? 0 : Infinity) : antes[n], de = n;
      if (f > 0) for (const salto of [1, 2]) // pular uma nota é possível, mas caro
        if (n - salto >= 0 && antes[n - salto] + (salto - 1) * 6 < base) { base = antes[n - salto] + (salto - 1) * 6; de = n - salto; }
      custo[n] = base + local(leituras[f], notas[n]); passo[n] = de;
    }
    veio.push(passo);
  }
  let fim = 0;
  for (let n = 0; n < N; n++) if (custo[n] + (N - 1 - n) * 6 < custo[fim] + (N - 1 - fim) * 6) fim = n;
  const total = custo[fim] + (N - 1 - fim) * 6, grupos = notas.map(() => []);
  for (let f = F - 1; f >= 0; f--) { grupos[fim].unshift(leituras[f]); fim = veio[f][fim]; }
  return { custo: total, grupos };
}
