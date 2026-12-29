// Contas sobre o progresso. Só lê os dados: nada aqui toca na tela nem no microfone, então dá para testar tudo.
import { TRILHAS, acharAula, proxima } from './aulas.js';
import { ACORDES } from './acordes.js';
import { MUSICAS } from './musicas.js';

export const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const somaDias = (chave, n) => { const [a, m, d] = chave.split('-').map(Number); return dia(new Date(a, m - 1, d + n)); };
export const LIMITE = 70; // por cento de acerto medido para o app chamar de aprendido

export const segundos = (d, chave) => Object.values(d.tempo[chave] ?? {}).reduce((s, x) => s + x, 0);
export const segundosTotal = d => Object.keys(d.tempo).reduce((s, k) => s + segundos(d, k), 0);
export const duracao = s => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };

/** Dias seguidos de treino. O dia de hoje ainda sem treino não quebra a sequência. */
export function sequencia(dias, hoje = dia()) {
  let atual = 0; for (let k = dias[hoje] ? hoje : somaDias(hoje, -1); dias[k]; k = somaDias(k, -1)) atual++;
  let maior = 0, corre = 0, antes = null;
  for (const k of Object.keys(dias).filter(k => dias[k]).sort()) { corre = antes && somaDias(antes, 1) === k ? corre + 1 : 1; maior = Math.max(maior, corre); antes = k; }
  return { atual, maior };
}
export const andamento = (d, t) => { const a = TRILHAS[t].aulas, feitas = a.filter(x => d.feitas[x.id]).length; return { feitas, total: a.length, parte: feitas / a.length }; };
export const andamentoModulo = (d, m) => { const feitas = m.aulas.filter(x => d.feitas[x.id]).length; return { feitas, total: m.aulas.length, parte: feitas / m.aulas.length }; };
/** Um módulo de "Fazer música" abre quando as aulas que ele pede foram feitas. Devolve as que faltam. */
export const falta = (d, m) => (m.pede ?? []).filter(id => !d.feitas[id]).map(acharAula);

/** A próxima aula de cada caminho, com a mais importante primeiro. */
export function plano(d) {
  const projeto = TRILHAS.juntos.modulos.find(m => m.aulas.some(a => !d.feitas[a.id])), fila = [];
  if (projeto && !falta(d, projeto).length) fila.push(acharAula(projeto.aulas.find(a => !d.feitas[a.id]).id));
  // Entre violão e canto, vem antes a trilha que está mais atrás.
  fila.push(...['violao', 'canto'].sort((a, b) => andamento(d, a).parte - andamento(d, b).parte).map(t => proxima(t, d.feitas)).filter(Boolean).map(a => acharAula(a.id)));
  if (!fila.length && projeto) fila.push(acharAula(projeto.aulas.find(a => !d.feitas[a.id]).id));
  return fila;
}

const ENSINA = { v4: 'Em', v6: 'G', v5: 'D', v7: 'C' };
/** firme: o microfone conferiu. visto: a aula foi feita. novo: ainda não apareceu. */
export const estadoAcorde = (d, nome) => d.recordes[`acorde-${nome}`] ? 'firme' : Object.entries(ENSINA).some(([a, n]) => n === nome && d.feitas[a]) ? 'visto' : 'novo';
export const acordesConhecidos = d => Object.keys(ACORDES).filter(n => estadoAcorde(d, n) !== 'novo');
export const melhorTroca = d => Object.entries(d.recordes).filter(([k]) => k.startsWith('troca-')).map(([k, n]) => ({ de: k.split('-')[1], para: k.split('-')[2], n: +n })).sort((a, b) => b.n - a.n)[0] ?? null;

export const estadoMusica = (d, id) => {
  const violao = d.notas[`musica-${id}-violao`], canto = d.notas[`musica-${id}-canto`], juntos = !!d.recordes[`musica-${id}-juntos`];
  return { violao, canto, juntos, aprendida: violao >= LIMITE || canto >= LIMITE };
};
export const musicasAprendidas = d => MUSICAS.filter(m => estadoMusica(d, m.id).aprendida);
/** Média das melhores notas de frases cantadas, ou null se nada foi medido. */
export function mediaCanto(d) {
  const v = Object.entries(d.notas).filter(([k]) => /^(canto-|escala|musica-.*-canto)/.test(k)).map(([, n]) => n);
  return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null;
}

/** O que o app mediu para esta aula. null quando não há o que medir. */
export function medir(d, m) {
  if (!m) return null;
  if (m.quiz) return { feito: !!d.recordes[`quiz-${m.quiz}`], texto: 'Você respondeu tudo certo.' };
  if (m.recorde) return { feito: !!d.recordes[m.recorde], texto: m.texto };
  if (m.acorde) return { feito: !!d.recordes[`acorde-${m.acorde}`], texto: `O microfone conferiu o ${ACORDES[m.acorde].nome}: soou certo.` };
  if (m.troca) { const n = +(d.recordes[`troca-${m.troca.join('-')}`] ?? 0); return { feito: n >= m.meta, texto: `Seu recorde é de ${n} trocas em um minuto.`, parcial: n ? `Você fez ${n} trocas em um minuto. A meta é ${m.meta}.` : null }; }
  if (m.nota) { const n = d.notas[m.nota]; return { feito: n >= m.min, texto: `Você já acertou ${n}%.`, parcial: n !== undefined ? `Você acertou ${n}%. A meta é ${m.min}%.` : null }; }
  if (m.musica) { const n = d.notas[`musica-${m.musica.join('-')}`]; return { feito: n >= LIMITE, texto: `Você já acertou ${n}% desta música.`, parcial: n !== undefined ? `Você acertou ${n}%. A meta é ${LIMITE}%.` : null }; }
  if (m.frases) { const n = Object.entries(d.notas).filter(([k, v]) => k.startsWith(`canto-${m.frases}-`) && v >= LIMITE).length; return { feito: n >= m.quantas, texto: `${n} frases com ${LIMITE}% ou mais de acerto.`, parcial: n ? `${n} de ${m.quantas} frases chegaram a ${LIMITE}%.` : null }; }
  if (m.voz) return { feito: !!d.voz.medida, texto: 'Sua faixa foi medida e as músicas já estão no seu tom.' };
  return null;
}

/** Conquistas: cada uma tem um critério que o app consegue verificar. */
export const CONQUISTAS = [
  { id: 'primeira', nome: 'Primeiro passo', como: 'Concluir uma aula', ok: d => Object.keys(d.feitas).length >= 1 },
  { id: 'afinado', nome: 'Tudo no tom', como: 'Afinar as seis cordas', ok: d => !!d.recordes.afinador },
  { id: 'acorde', nome: 'Som limpo', como: 'Ter um acorde conferido pelo microfone', ok: d => Object.keys(d.recordes).some(k => k.startsWith('acorde-')) },
  { id: 'quatro', nome: 'Quatro acordes', como: 'Conferir Mi menor, Sol, Ré e Dó', ok: d => ['Em', 'G', 'D', 'C'].every(n => d.recordes[`acorde-${n}`]) },
  { id: 'troca', nome: 'Mão ligeira', como: 'Fazer 20 trocas em um minuto', ok: d => (melhorTroca(d)?.n ?? 0) >= 20 },
  { id: 'nota', nome: 'Na mosca', como: 'Acertar as cinco notas do treino de voz', ok: d => !!d.recordes.nota },
  { id: 'semana', nome: 'Sete dias', como: 'Treinar sete dias seguidos', ok: d => sequencia(d.dias).maior >= 7 },
  { id: 'hora', nome: 'Cinco horas de música', como: 'Somar cinco horas de treino', ok: d => segundosTotal(d) >= 18000 },
  { id: 'musica', nome: 'Primeira música', como: `Acertar ${LIMITE}% de uma música`, ok: d => musicasAprendidas(d).length >= 1 },
  { id: 'inteiro', nome: 'Violão e voz', como: 'Tocar e cantar uma música até o fim', ok: d => MUSICAS.some(m => d.recordes[`musica-${m.id}-juntos`]) }];
/** Marca as conquistas novas e devolve quais são. */
export function novasConquistas(d, hoje = dia()) { const n = CONQUISTAS.filter(c => !d.conquistas[c.id] && c.ok(d)); n.forEach(c => { d.conquistas[c.id] = hoje; }); return n; }

/** Até três metas próximas, cada uma levando a uma tela. */
export function metas(d, hoje = dia()) {
  const m = [], hojeS = segundos(d, hoje), alvo = d.meta * 60;
  if (hojeS < alvo) m.push({ nome: `Treinar ${d.meta} minutos hoje`, tem: hojeS, de: alvo, texto: `${Math.floor(hojeS / 60)} de ${d.meta} min` });
  const falta1 = ['Em', 'G', 'D', 'C'].find(n => estadoAcorde(d, n) === 'visto');
  if (falta1) m.push({ nome: `Conferir o ${ACORDES[falta1].nome} no microfone`, tem: 0, de: 1, texto: 'Praticar acordes', ir: ['ferramenta', { f: 'acordes', n: falta1 }] });
  for (const t of ['violao', 'canto']) { const mod = TRILHAS[t].modulos.find(x => x.aulas.some(a => !d.feitas[a.id])); if (mod) { const a = andamentoModulo(d, mod); m.push({ nome: `Fechar “${mod.nome}”`, tem: a.feitas, de: a.total, texto: `${TRILHAS[t].nome}, ${a.feitas} de ${a.total} aulas`, ir: ['aprender', { t }] }); } }
  const quase = MUSICAS.find(x => { const e = estadoMusica(d, x.id); return !e.aprendida && (e.violao || e.canto); });
  if (quase) m.unshift({ nome: `Chegar a ${LIMITE}% em “${quase.titulo}”`, tem: Math.max(estadoMusica(d, quase.id).violao ?? 0, estadoMusica(d, quase.id).canto ?? 0), de: LIMITE, texto: 'Música', ir: ['musica', { id: quase.id }] });
  return m.slice(0, 3);
}
/** A música que mais combina com o momento: a mais fácil ainda não aprendida cujos acordes já apareceram; senão, a primeira. */
export function recomendada(d) {
  const sabe = acordesConhecidos(d), abertas = MUSICAS.filter(m => !estadoMusica(d, m.id).aprendida);
  const m = abertas.find(x => x.acordes.every(a => sabe.includes(a))) ?? abertas[0] ?? MUSICAS[0], faltam = m.acordes.filter(a => !sabe.includes(a));
  return { musica: m, faltam };
}
/** Conserta dados de versões antigas sem perder nada. */
export function migrar(d) {
  if ((d.v ?? 1) < 2) { for (const { aulas } of Object.values(TRILHAS)) for (const a of aulas) if (a.herda && d.feitas[a.herda] && !d.feitas[a.id]) d.feitas[a.id] = d.feitas[a.herda]; d.v = 2; }
  return d;
}
