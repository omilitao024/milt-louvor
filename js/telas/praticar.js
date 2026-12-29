// Praticar: todas as ferramentas, separadas por mão, voz e tempo.
import { ACORDES } from '../acordes.js';
import { html } from '../html.js';
import { MUSICAS, musica, texto } from '../musicas.js';
import { estadoAcorde, LIMITE } from '../progresso.js';
import { cabeca, cabecaVolta, icone, para, peca } from './comum.js';

const CURSO = ['Em', 'G', 'D', 'C', 'Am', 'A', 'E'], PARES = [['Em', 'G'], ['G', 'D'], ['G', 'C'], ['C', 'D'], ['Em', 'D'], ['Am', 'G']];
const F = {
  afinador: ['Afinador', 'As seis cordas no ponto', 'praticar', 'violao'], acordes: ['Acordes', 'O app diz qual corda falhou', 'acordes', 'violao'], trocas: ['Troca de acordes', 'Quantas em um minuto?', 'troca', 'violao'],
  nota: ['Acertar a nota', 'Veja sua voz subir e descer', 'nota', 'canto'], frases: ['Frases', 'Correção sílaba por sílaba', 'frase', 'canto'], sustentar: ['Segurar a nota', 'Seis segundos sem cair', 'progresso', 'canto'], ouvido: ['Treino de ouvido', 'Subiu, desceu ou igual?', 'ouvido', 'canto'], respirar: ['Respirar e aquecer', 'Antes de cantar', 'respirar', 'canto'], extensao: ['Sua faixa de voz', 'Do grave ao agudo', 'extensao', 'canto'],
  metronomo: ['Metrônomo', 'De 40 a 160 batidas', 'metronomo', 'violao'], batidas: ['Batidas do violão', 'Três ritmos para tocar junto', 'violao', 'violao'], pulso: ['Pulso firme', 'Continue quando o som parar', 'pulso', 'violao'] };
export const areaDe = f => F[f]?.[3] ?? 'violao';
const GRUPOS = [['Violão', ['afinador', 'acordes', 'trocas']], ['Voz', ['nota', 'frases', 'sustentar', 'ouvido', 'respirar', 'extensao']], ['Ritmo', ['metronomo', 'batidas', 'pulso']]];
export const praticar = {
  desenhar: () => html`${cabeca('Praticar', 'O som do microfone é analisado no seu aparelho e não sai dele.')}
    ${GRUPOS.map(([g, fs]) => html`<section><h2>${g}</h2><ul class="ferramentas">${fs.map(f => html`<li><button ${para('ferramenta', { f })}><i>${icone(F[f][2])}</i><span><strong>${F[f][0]}</strong><small>${F[f][1]}</small></span></button></li>`)}</ul></section>`)}`,
};
const CORPO = {
  afinador: () => peca('afinador'), nota: () => peca('nota'), sustentar: () => peca('sustentar'), pulso: () => peca('pulso', {}), extensao: () => peca('extensao'),
  acordes: (e, d) => html`<div class="fichas acordes">${CURSO.map(k => html`<button class="ficha" data-acao="escolhe" data-n="${k}" aria-pressed="${(e.n ?? 'Em') === k}">${k}${estadoAcorde(d, k) === 'firme' ? icone('certo') : ''}</button>`)}</div>${peca('acorde', { nome: ACORDES[e.n] ? e.n : 'Em' })}`,
  trocas: e => { const k = +(e.n ?? 0); return html`<div class="fichas">${PARES.map(([a, b], i) => html`<button class="ficha" data-acao="escolhe" data-n="${i}" aria-pressed="${k === i}">${a} e ${b}</button>`)}</div>${peca('troca', { de: PARES[k][0], para: PARES[k][1] })}`; },
  frases: (e, d) => { const [id, n] = (e.n ?? 'aleluia:0').split(':'), m = musica(id), vistas = new Set(), linhas = m.linhas.filter(l => l.notas.length && !vistas.has(texto(l)) && vistas.add(texto(l)));
    return html`<div class="fichas">${MUSICAS.map(x => html`<button class="ficha" data-acao="escolhe" data-n="${x.id}:0" aria-pressed="${x.id === id}">${x.titulo}</button>`)}</div>${peca('frase', { musica: id, linha: +n })}
      <h2>Outras frases</h2><ul class="lista">${linhas.map(l => { const p = d.notas[`canto-${id}-${l.n}`]; return html`<li><button data-acao="escolhe" data-n="${id}:${l.n}" ${l.n === +n ? html`aria-current="true"` : ''}><span>${texto(l)}</span><b class="${p >= LIMITE ? 'bom' : ''}">${p !== undefined ? `${p}%` : ''}</b></button></li>`; })}</ul>`; },
  ouvido: e => { const n = e.n ?? 'direcao'; return html`<div class="escolha">${[['direcao', 'Subiu ou desceu'], ['distancia', 'Degrau ou salto']].map(([k, r]) => html`<button data-acao="escolhe" data-n="${k}" aria-pressed="${n === k}">${r}</button>`)}</div>${peca('ouvido', { modo: n })}`; },
  respirar: () => html`<section><h2>Respiração</h2>${peca('respirar', {})}</section><section><h2>Aquecimento</h2>${peca('aquecer', {})}</section>`,
  metronomo: () => peca('metronomo', { bpm: 72 }),
  batidas: e => { const n = e.n ?? 'marcada'; return html`<div class="escolha">${[['lenta', 'Lenta'], ['marcada', 'Por tempo'], ['completa', 'Baixo e cima']].map(([k, r]) => html`<button data-acao="escolhe" data-n="${k}" aria-pressed="${n === k}">${r}</button>`)}</div>${peca('metronomo', { bpm: 60, batida: n, acorde: 'G' })}<p>O app toca o Sol maior. Toque junto.</p>`; },
};
export const ferramenta = {
  desenhar: ({ estado: e, dados: d }) => html`${cabecaVolta(F[e.f][0], F[e.f][1])}<div class="ferramenta">${CORPO[e.f](e, d)}</div>`,
  acoes: { escolhe: ({ n }, app) => app.ir('ferramenta', { f: app.estado.f, n }, { troca: true, fica: app.estado.f !== 'frases' }) },
};
