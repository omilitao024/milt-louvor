// As músicas do app: letra, melodia e acordes, sílaba por sílaba.
// Os hinos estão em domínio público no Brasil (autores e tradutores falecidos há mais de 70 anos).
//
// Cada linha: { mel: 'grau/tempos ...', ac: 'tempo:acorde ...' }. Grau em semitons a partir da tônica (0 = sol, com os
// acordes na forma de Sol). A letra tem um pedaço por nota: 'per-' continua na palavra seguinte, '_' estica a sílaba anterior.
const FOI = [
  { mel: '0/.5 2/.5 4/1 4/.75 4/.25 4/1 5/.5 4/.5 4/.5 2/.5 2/.75 0/.25 2/1', ac: '1:G 5:D' },
  { mel: '2/.5 4/.5 5/1 5/.75 5/.25 5/1 7/.75 5/.25 4/3', ac: '1:D 5:G' },
  { mel: '4/.5 4/.5 5/1 5/.5 5/.5 -3/1 5/.5 5/.5 4/1 4/.5 2/.5 0/1', ac: '1:C 5:G' },
  { mel: '4/.5 4/.5 2/1 2/.5 0/.5 -1/.5 5/.5 4/.75 2/.25 0/3', ac: '1:D 5:G' }];
const FOI2 = { mel: '2/.5 4/.5 5/.5 5/.5 5/.75 5/.25 5/1 7/.75 5/.25 4/3', ac: '1:D 5:G' };
const PERTO = [
  { mel: '4/2 2/1 0/1 0/1.5 -3/.5 -3/2', ac: '0:G 4:C' },
  { mel: '-5/2 0/1 4/1 2/4', ac: '0:G 4:D' },
  { mel: '4/2 2/1 0/1 0/1.5 -3/.5 -3/2', ac: '0:G 4:C' },
  { mel: '-5/1 0/1 -1/1 2/1 0/4', ac: '0:G 2:D 4:G' },
  { mel: '7/2 9/1 7/1 7/1.5 4/.5 7/2', ac: '0:G 4:G' },
  { mel: '7/2 9/1 7/1 7/1.5 4/.5 2/2', ac: '0:G 6:D' }];
const SANTO = [
  { mel: '0/1 0/1 4/1 4/1 7/2 7/2', ac: '0:G 2:Em 4:D 6:G' },
  { mel: '9/1.5 9/.5 9/1 9/1 7/2 4/2', ac: '0:C 4:G' },
  { mel: '7/1.5 7/.5 7/1 7/1 12/2', ac: '0:D 4:Em' },
  { mel: '11/1 7/1 2/1 7/1 9/1.5 7/.5 7/4', ac: '0:D 2:D 6:D' },
  { mel: '9/1.5 9/.5 9/1 9/1 7/2 7/2', ac: '0:C 4:G' },
  { mel: '12/2 7/1 7/1 9/2', ac: '0:Em 2:G 4:C' },
  { mel: '4/2 5/1 2/1 2/1.5 0/.5 0/4', ac: '0:G 2:D 6:G' }];
const SEMPRE = [[PERTO[4], 'Sem- pre‿hei de su- pli- car'], [PERTO[5], 'mais per- to que- ro‿es- tar,'],
  [PERTO[2], 'mais per- to que- ro‿es- tar,'], [PERTO[3], 'meu Deus _ de Ti!']];

// Melodia criada para o app: só Mi menor e Sol, com notas vizinhas, para caber na primeira semana.
const ALELUIA = [
  { mel: '4/1 4/1 2/1 0/1 0/1 2/1 4/1 4/1', ac: '0:Em 4:G' },
  { mel: '4/1 2/1 0/2 2/1 2/1 4/2', ac: '0:Em 4:G' },
  { mel: '0/1 2/1 4/2 4/1 5/1 4/1 2/1', ac: '0:Em 4:G' },
  { mel: '4/1 2/1 0/2 2/1 2/1 0/2', ac: '0:Em 4:G' }];
const ALELUIA2 = { mel: '4/1 2/1 0/1 0/1 2/1 2/1 4/2', ac: '0:Em 4:G' }, ALELUIA3 = { mel: '0/1 2/1 4/1 4/1 4/1 5/1 4/1 2/1', ac: '0:Em 4:G' }, ALELUIA4 = { mel: '4/1 2/1 0/1 0/1 2/1 2/1 0/2', ac: '0:Em 4:G' };

/** nivel: 1 fácil, 2 médio, 3 desafio. ritmo: o jeito de bater sugerido (chaves de BATIDAS). */
export const NIVEIS = { 1: 'Fácil', 2: 'Médio', 3: 'Desafio' };
export const MUSICAS = [
  {
    id: 'aleluia', titulo: 'Aleluia, canto a Ti', nivel: 1, ritmo: 'marcada', bpm: 60, anacruse: 0, acordes: ['Em', 'G'],
    sobre: 'Dois acordes e notas vizinhas. Dá para tocar e cantar já nas primeiras semanas.',
    credito: 'Letra e melodia criadas para o Milt Louvor.', original: true,
    partes: [
      ['Estrofe 1', [[ALELUIA[0], 'A- le- lu- ia, a- le- lu- ia,'], [ALELUIA[1], 'can- to‿a Ti, Se- nhor. _'], [ALELUIA[2], 'Com a voz e‿o vi- o- lão'], [ALELUIA[3], 'can- to‿o Teu lou- vor. _']]],
      ['Estrofe 2', [[ALELUIA[0], 'A- le- lu- ia, a- le- lu- ia,'], [ALELUIA2, 'tu- do vem de Ti, Se- nhor.'], [ALELUIA3, 'Ca- da cor- da, ca- da no- ta'], [ALELUIA4, 'que- ro dar em Teu lou- vor.']]]],
  },
  {
    id: 'perto', titulo: 'Mais perto quero estar', nivel: 1, ritmo: 'lenta', bpm: 66, anacruse: 0, acordes: ['G', 'C', 'D'],
    sobre: 'Lenta, com três acordes. Dá tempo de pensar em cada troca.',
    credito: 'Letra: Sarah Flower Adams, versão de João Gomes da Rocha (1888). Música: Lowell Mason.',
    partes: [
      ['Estrofe 1', [[PERTO[0], 'Mais per- to que- ro‿es- tar,'], [PERTO[1], 'meu Deus, de Ti,'], [PERTO[2], 'in- da que se- ja‿a dor'], [PERTO[3], 'que me u- na‿a Ti.']]],
      ['Refrão', SEMPRE],
      ['Estrofe 2', [[PERTO[0], 'An- dan- do tris- te‿a- qui,'], [PERTO[1], 'na so- li- dão,'], [PERTO[2], 'paz e des- can- so‿a mim'], [PERTO[3], 'teus bra- _ ços são.']]],
      ['Refrão', SEMPRE],
      ['Estrofe 3', [[PERTO[0], 'Mi- nha‿al- ma can- ta- rá'], [PERTO[1], 'a Ti, Se- nhor,'], [PERTO[2], 'chei- a de gra- ti- dão'], [PERTO[3], 'por teu _ a- mor.']]],
      ['Refrão', SEMPRE]],
  },
  {
    id: 'cruz', titulo: 'Foi na cruz', nivel: 2, ritmo: 'marcada', bpm: 76, anacruse: 1, acordes: ['G', 'C', 'D'],
    sobre: 'A melodia fica numa faixa pequena, boa para quem está começando a cantar.',
    credito: 'Letra: Isaac Watts e Ralph E. Hudson, versão de Henry Maxwell Wright (1890). Música: Ralph E. Hudson.',
    partes: (() => {
      const refrao = ['Refrão', [[FOI[0], 'Foi na cruz, foi na cruz, on- de‿um di- _ a eu vi'], [FOI2, 'meu pe- ca- do cas- ti- ga- do‿em Je- sus;'],
        [FOI[2], 'foi a- li, pe- la fé, que meus o- lhos a- bri,'], [FOI[3], 'e‿eu a- go- ra me‿a- le- gro‿em su- a luz.']]];
      return [
        ['Estrofe 1', [[FOI[0], 'Oh! quão ce- go‿eu an- dei e per- di- _ do va- guei,'], [FOI[1], 'lon- ge, lon- ge do meu Sal- va- dor;'],
          [FOI[2], 'mas da gló- ria des- ceu e seu san- gue ver- teu'], [FOI[3], 'pra sal- var um tão po- bre pe- ca- dor.']]], refrao,
        ['Estrofe 2', [[FOI[0], 'Eu ou- vi- a fa- lar des- sa gra- _ ça sem par'], [FOI[1], 'que do céu trou- xe nos- so Je- sus;'],
          [FOI[2], 'mas eu sur- do me fiz, con- ver- ter-- me não quis'], [FOI[3], 'ao Se- nhor que por mim mor- reu na cruz.']]], refrao,
        ['Estrofe 3', [[FOI[0], 'Mas um di- a sen- ti meus pe- ca- _ dos e vi'], [FOI[1], 'so- bre mim o cas- ti- go da lei;'],
          [FOI[2], 'mas de- pres- sa fu- gi, em Je- sus me‿es- con- di'], [FOI[3], 'e re- fú- gio se- gu- ro ne- le‿a- chei.']]], refrao];
    })(),
  },
  {
    id: 'santo', titulo: 'Santo, Santo, Santo', nivel: 3, ritmo: 'lenta', bpm: 72, anacruse: 0, acordes: ['G', 'C', 'D', 'Em'],
    sobre: 'Junta os quatro acordes do curso e pede notas mais agudas.',
    credito: 'Letra: Reginald Heber, versão de João Gomes da Rocha (1888). Música: John Bacchus Dykes.',
    partes: [
      ['Estrofe 1', [[SANTO[0], 'San- to! San- to! San- to!'], [SANTO[1], 'Deus o- ni- po- ten- te,'], [SANTO[2], 'ce- do de ma- nhã'],
        [SANTO[3], 'can- ta- re- mos teu lou- vor.'], [SANTO[0], 'San- to! San- to! San- to!'], [SANTO[4], 'Deus Jeo- vá Tri- ú- no,'],
        [SANTO[5], 'és um só Deus,'], [SANTO[6], 'ex- cel- so Cri- a- dor.']]],
      ['Estrofe 2', [[SANTO[0], 'San- to! San- to! San- to!'], [SANTO[1], 'Deus o- ni- po- ten- te,'], [SANTO[2], 'tu- as o- bras lou--'],
        [SANTO[3], 'vam teu no- me com fer- vor.'], [SANTO[0], 'San- to! San- to! San- to!'], [SANTO[4], 'jus- to‿e com- pas- si- vo,'],
        [SANTO[5], 'és um só Deus,'], [SANTO[6], 'su- pre- mo Cri- a- dor.']]]],
  }];
const pares = texto => texto.split(' ').map(p => { const [a, b] = p.split(p.includes(':') ? ':' : '/'); return [+a, b]; });

// Depois desta nota começa outra palavra? Uma sílaba esticada só fecha a palavra no último '_'.
function espacoDepois(silabas, i) {
  if (silabas[i + 1] === '_') return false;
  let dona = i;
  while (silabas[dona] === '_') dona--;
  return !silabas[dona].endsWith('-');
}
/** Abre uma música em linhas com tempo: notas, sílabas e acordes contados em batidas desde o começo. */
export function abrir(musica) {
  let b = 0; const linhas = [], acordes = [];
  for (const [parte, itens] of musica.partes) for (const [molde, letra] of itens) {
    const inicio = b, silabas = letra.split(' ');
    for (const [em, nome] of pares(molde.ac)) if (acordes.at(-1)?.nome !== nome || (inicio + em - musica.anacruse) % 4 === 0) acordes.push({ b: inicio + em, nome });
    const notas = pares(molde.mel).map(([grau, d], i) => {
      const n = { grau, b, dur: +d, silaba: silabas[i].replace(/-$/, '').replace('‿', ' '), espaco: espacoDepois(silabas, i) };
      b += n.dur; return n;
    });
    linhas.push({ parte, inicio, fim: b, notas, n: linhas.length });
  }
  acordes.forEach((a, i) => { a.fim = acordes[i + 1]?.b ?? b; });
  return { ...musica, linhas, acordes, lista: musica.acordes, total: b };
}
export const musica = id => abrir(MUSICAS.find(m => m.id === id));

/** Junta as sílabas de volta em texto corrido. */
export const texto = linha => linha.notas.map(n => (n.silaba === '_' ? '' : n.silaba) + (n.espaco ? ' ' : '')).join('').trim();

/** "va" de "Salvador": diz a sílaba e, se ela for só um pedaço, a palavra. */
export function ondeFica(notas, i) {
  while (notas[i].silaba === '_') i--;
  let a = i, z = i;
  while (a > 0 && notas[a - 1].espaco === false) a--;
  while (z < notas.length - 1 && notas[z].espaco === false) z++;
  const limpa = t => t.replace(/[.,;:!?]/g, ''), palavra = limpa(notas.slice(a, z + 1).map(n => n.silaba === '_' ? '' : n.silaba).join('')), s = limpa(notas[i].silaba);
  return s === palavra ? `“${s}”` : `“${s}” de “${palavra}”`;
}

const TONICA = 55; // sol abaixo do dó central: a nota dos acordes sem capotraste
/** Escolhe a casa do capotraste e a oitava que melhor cabem na voz da pessoa. */
export function escolherTom(aberta, voz, temCapo = true) {
  const graus = aberta.linhas.flatMap(l => l.notas.map(n => n.grau)), menor = Math.min(...graus), maior = Math.max(...graus);
  let melhor = null;
  for (const oitava of [-12, 0, 12]) for (let capo = 0; capo <= (temCapo ? 7 : 0); capo++) {
    const t = TONICA + oitava + capo, fora = Math.max(0, voz.min - t - menor) + Math.max(0, t + maior - voz.max);
    const custo = fora * 10 + Math.abs((2 * t + menor + maior) / 2 - (voz.min + voz.max) / 2) * .5 + capo * .4;
    if (!melhor || custo < melhor.custo) melhor = { custo, capo, tonica: t, fora };
  }
  return melhor;
}
/** Duração em segundos na velocidade original. */
export const segundosDe = aberta => aberta.total * 60 / aberta.bpm;
export const VOZES = { grave: { min: 45, max: 62 }, aguda: { min: 57, max: 74 } };

/** Sequência de acordes sem letra, para treinar trocas no tempo. */
export function treino({ acordes: nomes, vezes = 4, bpm = 60 }) {
  const linhas = [], acordes = []; let b = 0;
  for (let v = 0; v < vezes; v++) {
    linhas.push({ parte: '', inicio: b, fim: b + nomes.length * 4, notas: [], n: v });
    for (const nome of nomes) { acordes.push({ b, fim: b + 4, nome }); b += 4; }
  }
  return { id: 'treino', chave: `treino-${nomes.join('-')}`, titulo: 'Treino de trocas', bpm, anacruse: 0, linhas, acordes, lista: [...new Set(nomes)], total: b, partes: [], treino: true };
}
