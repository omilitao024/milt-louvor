import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acharTom, corrigir, paraFreq, reconhecer, semitons } from '../js/dsp.js';
import { ACORDES, mapaDeNotas, notasDe, SOLTAS } from '../js/acordes.js';
import { corda } from '../js/sintese.js';

const sorteio = semente => () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const cents = (a, b) => Math.abs(a - b) * 100;

for (const taxa of [44100, 48000]) test(`acha a altura de cada corda do violão (${taxa} Hz)`, () => {
  for (const alvo of [...SOLTAS, 67, 71]) {
    const som = corda(paraFreq(alvo), taxa, 1, .5, sorteio(alvo));
    const r = acharTom(som.subarray(taxa * .2, taxa * .2 + 4096), taxa);
    assert.ok(r, `corda ${alvo} sem leitura`);
    assert.ok(cents(r.midi, alvo) < 6, `corda ${alvo}: leu ${r.midi.toFixed(2)}`);
  }
});
test('acha a altura de uma voz com harmônicos, vibrato e ruído', () => {
  const acaso = sorteio(7);
  for (const alvo of [43, 48, 55, 60, 67, 74]) for (const janela of [2048, 4096]) {
    const s = new Float32Array(janela); let fase = 0;
    for (let i = 0; i < s.length; i++) {
      fase += 2 * Math.PI * paraFreq(alvo + .15 * Math.sin(2 * Math.PI * 5.5 * i / 48000)) / 48000;
      s[i] = .1 * (Math.sin(fase) * .5 + Math.sin(2 * fase) + .6 * Math.sin(3 * fase)) + .01 * (acaso() - .5);
    }
    const r = acharTom(s, 48000);
    assert.ok(r && cents(r.midi, alvo) < 20, `voz ${alvo} janela ${janela}: ${r?.midi}`);
  }
});
test('silêncio e chiado não viram nota', () => {
  const acaso = sorteio(3);
  assert.equal(acharTom(new Float32Array(4096), 48000), null);
  assert.equal(acharTom(Float32Array.from({ length: 4096 }, () => acaso() - .5), 48000), null);
});

// Espectro em dB com janela de Blackman, como o do navegador.
function espectro(som, N = 16384) {
  const re = new Float64Array(N), im = new Float64Array(N);
  for (let i = 0; i < N; i++) re[i] = (som[i] || 0) * (.42 - .5 * Math.cos(2 * Math.PI * i / N) + .08 * Math.cos(4 * Math.PI * i / N));
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let l = 2; l <= N; l <<= 1) for (let i = 0; i < N; i += l) for (let k = 0; k < l / 2; k++) {
    const a = -2 * Math.PI * k / l, c = Math.cos(a), s = Math.sin(a), q = i + k + l / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c;
    re[q] = re[i + k] - x; im[q] = im[i + k] - y; re[i + k] += x; im[i + k] += y;
  }
  return Float32Array.from({ length: N / 2 }, (_, i) => 20 * Math.log10(Math.hypot(re[i], im[i]) / N + 1e-12));
}
function batida(notas, { taxa = 48000, semente = 1, celular = false, desafino = 0 } = {}) {
  const acaso = sorteio(semente), mix = new Float32Array(taxa);
  notas.forEach((n, i) => {
    if (n === null) return;
    const s = corda(paraFreq(n + desafino * (acaso() - .5)), taxa, 1, .5, acaso), forca = .5 + acaso() * .5;
    for (let k = 0; k < s.length; k++) if (k + i * 400 < mix.length) mix[k + i * 400] += s[k] * forca * .15;
  });
  if (celular) for (let v = 0, p = 0, a = 1 - 2 * Math.PI * 180 / taxa, i = 0; i < mix.length; i++) { const x = mix[i]; v = a * (v + x - p); p = x; mix[i] = v; } // microfone de celular corta graves
  for (let i = 0; i < mix.length; i++) mix[i] += .002 * (acaso() - .5);
  return espectro(mix.subarray(taxa * .15));
}
const NOMES = ['Em', 'G', 'D', 'C', 'Am'], mapa = mapaDeNotas(NOMES);
for (const celular of [false, true]) test(`reconhece os acordes ${celular ? 'com microfone de celular' : 'com som cheio'}`, () => {
  let certos = 0, total = 0; const erros = [];
  for (const nome of NOMES) for (let semente = 1; semente <= 12; semente++) for (const capo of [0, 3]) {
    const r = reconhecer(semitons(batida(notasDe(nome).map(n => n === null ? n : n + capo), { semente: semente * 31, celular, desafino: .2 }), 48000, capo), mapa);
    total++; if (r.nome === nome) certos++; else erros.push(`${nome}->${r.nome}`);
  }
  assert.ok(certos / total >= .97, `${certos}/${total} ${erros.join(' ')}`);
});
test('acorde com um dedo esquecido perde pontos para o acorde certo', () => {
  for (const nome of NOMES) {
    const certo = notasDe(nome), soltas = certo.map((n, i) => n === null ? null : SOLTAS[i]);
    const nota = som => reconhecer(semitons(batida(som, { semente: 77 }), 48000), mapa).lista.find(x => x.nome === nome).nota;
    assert.ok(nota(certo) > nota(soltas) + .1, `${nome}: ${nota(certo)} x ${nota(soltas)}`);
  }
});
test('violão todo solto não passa por acorde certo', () => {
  const r = reconhecer(semitons(batida(SOLTAS, { semente: 5 }), 48000), mapa);
  for (const a of NOMES) assert.ok(r.lista.find(x => x.nome === a).nota < .8, `${a} ${JSON.stringify(r.lista)}`);
});

// Melodia de "Foi na cruz": 6 notas com repetições.
const alvo = [[60, .5], [62, .5], [64, 1], [64, .75], [64, .25], [64, 1], [65, .5], [64, .5], [62, 1]]
  .reduce((l, [midi, d]) => { const inicio = l.at(-1)?.fim ?? 0; return [...l, { midi, inicio, fim: inicio + d * .8 }]; }, []);
function cantar(muda = {}, { atraso = 0, oitava = 0, ruido = .15, ritmo = 1 } = {}) {
  const acaso = sorteio(11), fim = alvo.at(-1).fim, l = [];
  for (let t = 0; t < fim * ritmo + .5; t += .035) {
    const i = alvo.findIndex(n => (t - atraso) / ritmo >= n.inicio && (t - atraso) / ritmo < n.fim - .03);
    l.push({ t, midi: i < 0 || muda[i] === null ? null : alvo[i].midi + oitava + (muda[i] ?? 0) + (acaso() - .5) * 2 * ruido });
  }
  return l;
}
test('canto afinado recebe tudo certo, mesmo atrasado ou em outra oitava', () => {
  for (const o of [{}, { atraso: .15 }, { oitava: -12 }, { oitava: 12, atraso: .1 }]) {
    const r = corrigir(alvo, cantar({}, o));
    assert.equal(r.acertos, alvo.length, JSON.stringify([o, r.notas]));
  }
});
test('aponta a nota desafinada e o lado', () => {
  const r = corrigir(alvo, cantar({ 2: -.8, 8: 2 }));
  assert.equal(r.notas[2].estado, 'quase-baixa'); assert.equal(r.notas[8].estado, 'fora-alta');
  assert.equal(r.notas.filter(n => n.estado === 'certa').length, alvo.length - 2, JSON.stringify(r.notas));
});
test('nota não cantada aparece como muda', () => {
  const r = corrigir(alvo, cantar({ 5: null, 6: null }));
  assert.equal(r.notas[6].estado, 'muda'); assert.equal(r.notas[0].estado, 'certa');
});
test('silêncio não é erro de afinação', () => assert.equal(corrigir(alvo, cantar(Object.fromEntries(alvo.map((_, i) => [i, null])))).cantou, false));
test('gravação enviada, em outra velocidade', () => {
  const r = corrigir(alvo, cantar({}, { ritmo: 1.35, atraso: 1.2 }), { livre: true });
  assert.ok(r.acertos >= alvo.length - 1, JSON.stringify(r.notas));
  const e = corrigir(alvo, cantar({ 8: -1.6 }, { ritmo: .85, atraso: .6 }), { livre: true });
  assert.equal(e.notas[8].estado, 'fora-baixa', JSON.stringify(e.notas));
});
test('gravação enviada em outro tom vale pela distância entre as notas', () => {
  for (const tom of [3, -4.4, 5.5, 12 + 2.3, -.5]) {
    const o = { ritmo: 1.1, atraso: .8, oitava: tom };
    const r = corrigir(alvo, cantar({}, o), { livre: true });
    assert.ok(r.acertos >= alvo.length - 1, tom + JSON.stringify(r.notas));
    const e = corrigir(alvo, cantar({ 8: -1.6 }, o), { livre: true });
    assert.equal(e.notas[8].estado, 'fora-baixa', tom + JSON.stringify(e.notas));
  }
});
test('ao vivo o tom é o do app: cantar tudo três semitons acima é erro', () => {
  assert.equal(corrigir(alvo, cantar({}, { oitava: 3 })).acertos, 0);
});
