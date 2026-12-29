import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUSICAS, abrir, escolherTom, texto, VOZES } from '../js/musicas.js';
import { ACORDES } from '../js/acordes.js';
for (const m of MUSICAS) test(`${m.titulo}: cada sílaba tem sua nota e os compassos fecham`, () => {
  for (const [parte, itens] of m.partes) itens.forEach(([molde, letra], i) =>
    assert.equal(letra.split(' ').length, molde.mel.split(' ').length, `${parte}, linha ${i + 1}: ${letra}`));
  const a = abrir(m);
  assert.equal(a.total % 4, 0);
  a.acordes.forEach((x, i) => { assert.ok(ACORDES[x.nome]); assert.ok(m.acordes.includes(x.nome)); assert.ok(x.fim > x.b, `acorde ${i}`); });
  console.log(a.linhas.map(texto).join(' / '));
  for (const [tipo, voz] of Object.entries(VOZES)) { const t = escolherTom(a, voz); assert.ok(t.fora <= 3, `${tipo} ${JSON.stringify(t)}`); console.log(tipo, JSON.stringify(t)); }
});
