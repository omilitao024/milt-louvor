// Quando o app pode dar um veredito e quando precisa dizer "não ouvi direito". Só contas, sem tela.
/** Diferença mínima entre o acorde mais parecido e o segundo para a leitura valer. */
export const FOLGA = .03;
/** Uma leitura de acorde: 'certo', 'outro' (com nome) ou 'duvida'. */
export function lerAcorde(leitura, esperado) {
  const [a, b] = leitura.lista;
  if (!leitura.nome || a.nota < .5 || (b && a.nota - b.nota < FOLGA)) return { tipo: 'duvida' };
  return a.nome === esperado ? { tipo: 'certo' } : { tipo: 'outro', nome: a.nome };
}
/** Junta as leituras de um trecho em que se esperava um acorde só. { sons, certos, duvidas } */
export const julgarTrecho = r => r.sons < 3 ? 'mudo' : r.certos >= 3 && r.certos >= r.sons * .35 ? 'certo' : r.duvidas > r.sons * .6 ? 'duvida' : 'errado';
/**
 * A gravação de voz dá para corrigir? leituras: [{ t, midi|null, v }] (v = volume), alvo: [{ inicio, fim }].
 * Precisa de nota clara em pelo menos um quarto do tempo em que havia o que cantar.
 */
export function vozConfiavel(alvo, leituras) {
  const dentro = leituras.filter(l => alvo.some(n => l.t >= n.inicio && l.t < n.fim)), base = dentro.length ? dentro : leituras;
  const claras = base.filter(l => l.midi !== null).length, altas = base.filter(l => (l.v ?? 0) > .02).length, n = base.length || 1;
  if (claras / n >= .25) return { ok: true };
  if (altas / n >= .4) return { ok: false, motivo: 'barulho', texto: 'Ouvi som, mas não uma nota clara. Pode ser barulho em volta ou a voz com muito ar. Prefiro não dar nota desta vez.' };
  return { ok: false, motivo: 'baixo', texto: claras ? 'Ouvi só pedaços da sua voz, então não dá para corrigir com segurança. Chegue mais perto do microfone.' : 'Não ouvi sua voz. Chegue mais perto do microfone e cante sem medo.' };
}
