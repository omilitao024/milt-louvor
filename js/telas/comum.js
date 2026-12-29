// Pedaços usados por mais de uma tela: ícones, cabeçalhos, medidas de progresso e blocos de texto.
import { html } from '../html.js';
const ICONES = {
  inicio: 'M4 11.2 12 4l8 7.2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9.500 20v-5.500h5V20',
  aprender: 'M8 19a2.300 2.300 0 1 1-4.600 0A2.300 2.300 0 0 1 8 19zM20.600 5A2.300 2.300 0 1 1 16 5a2.300 2.300 0 0 1 4.600 0zM8 19h7.500a3.500 3.500 0 0 0 0-7h-7a3.500 3.500 0 0 1 0-7H16',
  musicas: 'M9 17.500V6.500l10-2.300v11M9 17.500a2.800 2.300 0 1 1-5.600 0 2.800 2.300 0 0 1 5.600 0zM19 15.200a2.800 2.300 0 1 1-5.600 0 2.800 2.300 0 0 1 5.600 0z',
  praticar: 'M7 3v6.500a5 5 0 0 0 10 0V3M12 14.500V21M9.500 21h5',
  progresso: 'M3 17c2 0 2.200-6 4.300-6s2.200 4 4.300 4S14 5 16.500 5 19 9 21 9M4 21h16',
  violao: 'M12 2.500V11M12 11c2 0 3.400 1.100 3.400 2.700 0 1.200-.8 1.500-.8 2.300s1.900 1.200 1.900 2.800-1.900 2.700-4.500 2.700-4.500-1.100-4.500-2.700 1.900-2 1.900-2.800-.8-1.100-.8-2.300C8.600 12.100 10 11 12 11z',
  canto: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M9 21h6',
  juntos: 'M8 4a2.200 2.200 0 0 1 2.200 2.200v3.600a2.200 2.200 0 0 1-4.400 0V6.200A2.200 2.200 0 0 1 8 4zM3.500 10.500a4.500 4.500 0 0 0 9 0M8 15v5M17.500 4v6M17.500 10c1.700 0 2.700.9 2.700 2.200 0 1-.6 1.300-.6 2s1.400 1 1.400 2.500S19.600 20 17.500 20s-3.500-1.300-3.500-3.300',
  metronomo: 'M8.500 3h7L19 21H5zM12 15l5-9M6.300 15h11.400',
  acordes: 'M5 4h14M5 4v17M9.700 4v17M14.300 4v17M19 4v17M5 9.700h14M5 15.300h14',
  troca: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4', ouvido: 'M7 9.500a5.500 5.500 0 1 1 11 0c0 4-3.500 4.500-3.500 8A3.300 3.300 0 0 1 8.500 19M10 10a2.500 2.500 0 1 1 4 2',
  respirar: 'M3 9h10.500a2.750 2.750 0 1 0-2.700-3.300M3 13.500h15a3 3 0 1 1-2.900 3.700M3 18h7', extensao: 'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M4 12h4M16 12h4', frase: 'M4 7h6M13 7h7M4 12h10M17 12h3M4 17h4M11 17h9', nota: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', pulso: 'M3 12h4l2.500-7 4.500 14 2.500-7H21',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM9 14.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400z',
  toca: 'M8 5.200v13.600L19 12z', certo: 'M5 12.500l4.500 4.500L19 7.500', volta: 'M15 5l-7 7 7 7', segue: 'M9 5l7 7-7 7', baixo: 'M5 9l7 7 7-7', lapis: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z',
};
export const icone = (n, classe = '') => html`<svg class="icone ${classe} ${n === 'toca' ? 'cheio' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONES[n]}"/></svg>`;
export const peca = (nome, props = {}) => html`<div data-peca="${nome}" data-props="${JSON.stringify(props)}"></div>`;
export const para = (tela, estado) => html`data-acao="ir" data-tela="${tela}" data-estado="${JSON.stringify(estado ?? {})}"`;
export const cabeca = (titulo, sub, extra = '') => html`<header class="cabeca"><div><h1>${titulo}</h1>${sub ? html`<p>${sub}</p>` : ''}</div>${extra}</header>`;
export const cabecaVolta = (titulo, sub) => html`<header class="cabeca com-volta"><button class="redondo" data-acao="voltar" aria-label="Voltar">${icone('volta')}</button><div><h1>${titulo}</h1>${sub ? html`<p>${sub}</p>` : ''}</div></header>`;
export const NOME_VIA = { violao: 'Violão', canto: 'Canto', juntos: 'Violão e voz' };
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
export const dataCurta = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }); };

export const PALHETA = 'M60 114.700C48.800 114.700 37.600 99.100 26.400 78.900 13 54.300 6.200 36.300 10.700 25.100 16.300 9.500 37.600 5 60 5S103.700 9.500 109.300 25.100C113.800 36.300 107 54.300 93.600 78.900 82.400 99.100 71.200 114.700 60 114.700Z';
let conta = 0;
/** A palheta que enche com o treino do dia. parte vai de 0 a 1. */
export function palheta(parte, rotulo) {
  const id = `pal${++conta}`, y = 114 - Math.min(1, parte) * 112;
  return html`<svg class="palheta-meta ${parte >= 1 ? 'cheia' : ''}" viewBox="0 0 120 120" role="img" aria-label="${rotulo}"><clipPath id="${id}"><path d="${PALHETA}"/></clipPath><path class="vazio" d="${PALHETA}"/><g clip-path="url(#${id})">
    ${parte > 0 ? html`<g class="nivel" style="--y:${y.toFixed(1)}px"><path d="M-120 0q15 -7 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V130H-120z"/></g>` : ''}</g></svg>`;
}
/** Violão medido em casas do braço: cada casa é um módulo. partes: [0..1]. */
export const medidaBraco = (partes, rotulo) => { const l = 300 / partes.length;
  return html`<svg class="medida braco" viewBox="0 0 304 44" preserveAspectRatio="none" role="img" aria-label="${rotulo}"><rect class="madeira" x="2" width="300" height="44" rx="6"/>${partes.map((p, i) => p ? html`<rect class="feito" x="${2 + i * l}" width="${(l * p).toFixed(1)}" height="44" ${i ? '' : html`rx="6"`}/>` : '')}
    ${partes.slice(1).map((_, i) => html`<path class="ferro" d="M${2 + (i + 1) * l} 0V44"/>`)}${[6, 12.4, 18.8, 25.2, 31.6, 38].map((y, i) => html`<path class="corda" style="stroke-width:${(2.2 - i * .25).toFixed(2)}" d="M2 ${y}H302"/>`)}</svg>`; };
/** Canto medido numa onda que vai se acendendo. */
export const medidaOnda = (parte, rotulo) => { const d = 'M4 22' + Array.from({ length: 10 }, (_, i) => `q14.800 ${i % 2 ? 34 : -34} 29.600 0`).join('');
  const id = `onda${++conta}`;
  return html`<svg class="medida onda" viewBox="0 0 304 44" preserveAspectRatio="none" role="img" aria-label="${rotulo}"><path class="trilho" d="${d}"/><clipPath id="${id}"><rect width="${parte ? (4 + parte * 300).toFixed(1) : 0}" height="44"/></clipPath><path class="feito" clip-path="url(#${id})" d="${d}"/></svg>`; };
export const barra = (tem, de) => html`<i class="barra" aria-hidden="true"><i style="width:${Math.min(100, tem / de * 100).toFixed(0)}%"></i></i>`;
export const nivel = n => html`<span class="nivel-pontos" aria-hidden="true">${[1, 2, 3].map(i => html`<i class="${i <= n ? 'tem' : ''}"></i>`)}</span>`;
export const bloco = b => typeof b === 'string' ? html`<p>${b}</p>` : b.ol ? html`<ol class="passo-a-passo">${b.ol.map(x => html`<li>${x}</li>`)}</ol>` : b.ul ? html`<ul class="pontos">${b.ul.map(x => html`<li>${x}</li>`)}</ul>` : html`<p class="dica">${b.dica}</p>`;
