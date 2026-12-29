import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.window ??= {}; // guarda.js só pergunta se está no Claude
import { acharAula, proxima, todasAulas, TRILHAS } from '../js/aulas.js';
import { CONQUISTAS, estadoAcorde, falta, mediaCanto, medir, metas, migrar, novasConquistas, plano, recomendada, segundosTotal, sequencia } from '../js/progresso.js';
import { MUSICAS } from '../js/musicas.js';
import { filtrar } from '../js/telas/musicas.js';
const { novos } = await import('../js/guarda.js');
const com = x => ({ ...novos(), ...x });

test('sequência: conta dias seguidos, atravessa mês e não quebra porque hoje ainda não treinou', () => {
  const d = { '2026-01-30': 1, '2026-01-31': 1, '2026-02-01': 1, '2026-02-03': 1 };
  assert.deepEqual(sequencia(d, '2026-02-01'), { atual: 3, maior: 3 });
  assert.equal(sequencia(d, '2026-02-02').atual, 3); assert.equal(sequencia(d, '2026-02-05').atual, 0);
  assert.deepEqual(sequencia({}, '2026-02-05'), { atual: 0, maior: 0 });
});
test('progresso antigo (versão 1) continua: aulas que foram divididas já aparecem feitas', () => {
  const d = migrar(com({ v: 1, feitas: { v1: '2026-12-01', v6: '2026-12-05' }, notas: { escala: 80 } }));
  assert.equal(d.v, 2); assert.equal(d.feitas.vcord, '2026-12-01'); assert.equal(d.feitas.vt2, '2026-12-05'); assert.equal(d.feitas.vt3, undefined); assert.equal(d.notas.escala, 80);
  const depois = migrar(com({ v: 2, feitas: { v1: 'x' } })); assert.equal(depois.feitas.vcord, undefined, 'quem já está na versão 2 não ganha aula de graça');
});
test('curso: ids únicos, objetivo e confirmação em toda aula, e toda música pedida existe', () => {
  const ids = Object.values(TRILHAS).flatMap(t => t.aulas.map(a => a.id)); assert.equal(new Set(ids).size, ids.length);
  for (const a of todasAulas()) { assert.ok(a.objetivo && a.confirma.pergunta && a.passos.length && a.min, a.id); assert.ok(a.passos.some(p => p.peca) , `${a.id} sem exercício`); assert.ok(a.passos.some(p => p.imagem || p.peca), a.id); }
  for (const m of TRILHAS.juntos.modulos) { assert.ok(MUSICAS.some(x => x.id === m.musica)); for (const id of m.pede) assert.ok(acharAula(id), id); }
});
test('plano: começa pelas duas trilhas e chama "Fazer música" quando a base está pronta', () => {
  assert.deepEqual(plano(novos()).map(a => a.id), ['v1', 'c2']);
  const d = com({ feitas: { v6: 'x', c4: 'x' } }); assert.equal(plano(d)[0].id, 'a1'); assert.equal(falta(d, TRILHAS.juntos.modulos[1]).length, 3);
  const tudo = com({ feitas: Object.fromEntries(todasAulas().map(a => [a.id, 'x'])) }); assert.deepEqual(plano(tudo), []); assert.equal(proxima('canto', tudo.feitas), undefined);
});
test('confirmação: só diz "conferido" quando houve medida; abaixo da meta mostra quanto falta', () => {
  const a = acharAula('vt1').confirma.mede; assert.equal(medir(novos(), a).feito, false); assert.ok(!medir(novos(), a).parcial);
  const meio = medir(com({ recordes: { 'troca-Em-G': 9 } }), a); assert.equal(meio.feito, false); assert.match(meio.parcial, /9 trocas/); assert.equal(medir(com({ recordes: { 'troca-Em-G': 15 } }), a).feito, true);
  assert.equal(medir(novos(), acharAula('c1').confirma.mede), null); for (const x of todasAulas()) assert.doesNotThrow(() => medir(novos(), x.confirma.mede));
  assert.equal(medir(com({ notas: { 'canto-perto-0': 90, 'canto-perto-1': 40 } }), acharAula('b3').confirma.mede).feito, false);
});
test('acordes, música recomendada e filtros', () => {
  const d = com({ feitas: { v4: 'x', v6: 'x' }, recordes: { 'acorde-Em': true } }); assert.deepEqual(['Em', 'G', 'D'].map(n => estadoAcorde(d, n)), ['firme', 'visto', 'novo']);
  assert.deepEqual([recomendada(d).musica.id, recomendada(d).faltam], ['aleluia', []]); d.notas['musica-aleluia-violao'] = 80; assert.deepEqual([recomendada(d).musica.id, recomendada(d).faltam], ['perto', ['C', 'D']]);
  assert.equal(filtrar(MUSICAS, { nivel: 0, sei: true }, ['Em', 'G']).length, 1); assert.equal(filtrar(MUSICAS, { nivel: 2, sei: false }, []).length, 1); assert.equal(filtrar(MUSICAS, { nivel: 0, sei: true }, []).length, 0);
});
test('conquistas e metas saem do que foi feito, e cada conquista só aparece uma vez', () => {
  const d = novos(); assert.deepEqual(novasConquistas(d), []); assert.equal(mediaCanto(d), null); assert.equal(metas(d).length, 3);
  d.feitas.v1 = 'x'; d.tempo = { '2026-01-01': { violao: 10000, canto: 8000 } }; assert.equal(segundosTotal(d), 18000);
  assert.deepEqual(novasConquistas(d).map(c => c.id), ['primeira', 'hora']); assert.deepEqual(novasConquistas(d), []); assert.equal(new Set(CONQUISTAS.map(c => c.id)).size, CONQUISTAS.length);
});
