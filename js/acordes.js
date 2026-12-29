// Os acordes do curso. Cordas da 6ª (grave) para a 1ª (aguda): casa, 0 = solta, null = não toca.
// Dedos da mão que aperta: 1 indicador, 2 médio, 3 anelar, 4 mínimo.
export const SOLTAS = [40, 45, 50, 55, 59, 64];
export const CORDAS = [
  { nome: 'mi', ordem: '6ª', dica: 'a mais grossa' }, { nome: 'lá', ordem: '5ª' }, { nome: 'ré', ordem: '4ª' },
  { nome: 'sol', ordem: '3ª' }, { nome: 'si', ordem: '2ª' }, { nome: 'mi', ordem: '1ª', dica: 'a mais fina' }];
export const ACORDES = {
  Em: { nome: 'Mi menor', casas: [0, 2, 2, 0, 0, 0], dedos: [0, 2, 3, 0, 0, 0] },
  G: { nome: 'Sol maior', casas: [3, 2, 0, 0, 0, 3], dedos: [2, 1, 0, 0, 0, 3] },
  D: { nome: 'Ré maior', casas: [null, null, 0, 2, 3, 2], dedos: [0, 0, 0, 1, 3, 2] },
  C: { nome: 'Dó maior', casas: [null, 3, 2, 0, 1, 0], dedos: [0, 3, 2, 0, 1, 0] },
  Am: { nome: 'Lá menor', casas: [null, 0, 2, 2, 1, 0], dedos: [0, 0, 2, 3, 1, 0] },
  A: { nome: 'Lá maior', casas: [null, 0, 2, 2, 2, 0], dedos: [0, 0, 1, 2, 3, 0] },
  E: { nome: 'Mi maior', casas: [0, 2, 2, 1, 0, 0], dedos: [0, 2, 3, 1, 0, 0] },
};
export const notasDe = nome => ACORDES[nome].casas.map((c, i) => c === null ? null : SOLTAS[i] + c);
export const mapaDeNotas = nomes => Object.fromEntries(nomes.map(n => [n, notasDe(n).filter(x => x !== null)]));
