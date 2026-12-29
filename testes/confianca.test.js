import test from 'node:test'; import assert from 'node:assert/strict';
import { julgarTrecho, lerAcorde, vozConfiavel } from '../js/confianca.js';
const leitura = (a, b) => ({ nome: a[1] >= .3 ? a[0] : null, lista: [a, b].map(([nome, nota]) => ({ nome, nota })) });
test('acorde: leitura fraca ou empatada vira dúvida, nunca acerto nem erro', () => {
  assert.deepEqual(lerAcorde(leitura(['G', .9], ['Em', .7]), 'G'), { tipo: 'certo' }); assert.deepEqual(lerAcorde(leitura(['Em', .9], ['G', .7]), 'G'), { tipo: 'outro', nome: 'Em' });
  assert.equal(lerAcorde(leitura(['G', .42], ['Em', .2]), 'G').tipo, 'duvida'); assert.equal(lerAcorde(leitura(['G', .8], ['Em', .79]), 'G').tipo, 'duvida');
});
test('trecho: separa certo, mudo, dúvida e errado', () => {
  assert.equal(julgarTrecho({ sons: 10, certos: 6, duvidas: 2 }), 'certo'); assert.equal(julgarTrecho({ sons: 1, certos: 0, duvidas: 0 }), 'mudo');
  assert.equal(julgarTrecho({ sons: 10, certos: 1, duvidas: 8 }), 'duvida'); assert.equal(julgarTrecho({ sons: 10, certos: 1, duvidas: 2 }), 'errado');
});
test('voz: barulho e silêncio não recebem nota', () => {
  const alvo = [{ inicio: 0, fim: 2 }], l = (midi, v) => Array.from({ length: 40 }, (_, i) => ({ t: i * .05, midi: i % 10 < midi ? 60 : null, v }));
  assert.equal(vozConfiavel(alvo, l(8, .1)).ok, true); assert.equal(vozConfiavel(alvo, l(1, .1)).motivo, 'barulho'); assert.equal(vozConfiavel(alvo, l(0, .001)).motivo, 'baixo'); assert.match(vozConfiavel(alvo, l(1, .001)).texto, /pedaços/); assert.equal(vozConfiavel(alvo, []).ok, false);
});
test('todos os arquivos do app estão na lista que funciona sem internet', async () => {
  const { readFileSync, readdirSync } = await import('node:fs'), raiz = new URL('..', import.meta.url).pathname, sw = readFileSync(raiz + 'sw.js', 'utf8');
  const lista = new Function('self', `${sw.slice(0, sw.indexOf('self.addEventListener'))}; return ARQUIVOS`)({});
  const js = readdirSync(raiz + 'js', { recursive: true }).filter(f => f.endsWith('.js')).map(f => `js/${f}`); assert.deepEqual(js.filter(f => !lista.includes(f)), []);
  for (const f of lista.slice(1)) assert.doesNotThrow(() => readFileSync(raiz + f), f);
});
