// Desenhos das aulas, em SVG. As cores vêm do CSS (tema claro ou escuro), nunca daqui.
import { ACORDES, CORDAS } from './acordes.js';
import { html } from './html.js';

/** Diagrama visto de frente: a 6ª corda (grossa) à esquerda; no violão de canhoto, à direita. */
export function diagrama(nome, { canhoto = false, estados = [], classe = '' } = {}) {
  const { casas, dedos } = ACORDES[nome], x = i => 24 + (canhoto ? 5 - i : i) * 24, y = c => 34 + (c - .5) * 34;
  return html`<svg class="diagrama ${classe}" viewBox="0 0 168 176" role="img" aria-label="Diagrama do acorde ${ACORDES[nome].nome}">
    <path class="pestana" d="M21 34H147"/>${[1, 2, 3, 4].map(c => html`<path class="traste" d="M24 ${34 + c * 34}H144"/>`)}
    ${casas.map((c, i) => html`<path class="corda ${estados[i] ?? ''}" style="stroke-width:${(3.4 - i * .42).toFixed(1)}" d="M${x(i)} 34V170"/>`)}
    ${casas.map((c, i) => c === null ? html`<path class="nao" d="M${x(i) - 5} 13l10 10m0-10l-10 10"/>`
      : c === 0 ? html`<circle class="solta ${estados[i] ?? ''}" cx="${x(i)}" cy="18" r="6"/>`
      : html`<g class="dedo d${dedos[i]} ${estados[i] ?? ''}"><circle cx="${x(i)}" cy="${y(c)}" r="12.5"/><text x="${x(i)}" y="${y(c) + 5.5}">${dedos[i]}</text></g>`)}
  </svg>`;
}
const DEDOS = ['', 'indicador', 'médio', 'anelar', 'mínimo'];
/** Instruções de montagem, um dedo por vez, na cor do desenho. */
export const montagem = nome => {
  const { casas, dedos } = ACORDES[nome];
  return [1, 2, 3, 4].filter(d => dedos.includes(d)).map(d => { const i = dedos.indexOf(d);
    return html`<li><i class="cor d${d}">${d}</i><span><b>${CORDAS[i].ordem} corda, casa ${casas[i]}</b><small>dedo ${DEDOS[d]}</small></span></li>`; });
};
export const naoToca = nome => ACORDES[nome].casas.map((c, i) => c === null ? CORDAS[i].ordem : null).filter(Boolean);

const quadro = (l, a, rotulo, dentro, classe = '') => html`<svg class="ilustra ${classe}" viewBox="0 0 ${l} ${a}" role="img" aria-label="${rotulo}">${dentro}</svg>`;
const t = (x, y, s, lado = 'middle', classe = '') => html`<text x="${x}" y="${y}" text-anchor="${lado}" class="${classe}">${s}</text>`;
const onda = (x0, x1, y, amp, ciclos) => { let d = `M${x0} ${y}`; const p = (x1 - x0) / (ciclos * 2); for (let i = 0; i < ciclos * 2; i++) d += `q${p / 2} ${(i % 2 ? 2 : -2) * amp} ${p} 0`; return d; };
const CORPO = 'M0 -110C34 -110 58 -94 58 -64C58 -42 48 -36 48 -22C48 -4 80 4 80 46C80 88 46 108 0 108S-80 88 -80 46C-80 4 -48 -4 -48 -22C-48 -36 -58 -42 -58 -64C-58 -94 -34 -110 0 -110Z';
const violaoPequeno = (x, y, k, r) => html`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><path class="f-acento" d="${CORPO}"/><path class="f-tinta" d="M-13 -280H13V-30H-13ZM-19 -330Q0 -338 19 -330L15 -280H-15Z"/><circle class="f-tinta" cy="-22" r="25"/><path class="f-tinta" d="M-34 54H34V66H-34Z"/></g>`;

export const violao = () => {
  const rotulo = (y, x, s, lado) => html`<path class="guia" d="M${lado === 'e' ? 104 : 256} ${y}H${x}"/>${t(lado === 'e' ? 98 : 262, y + 5, s, lado === 'e' ? 'end' : 'start')}`;
  return quadro(360, 470, 'Partes do violão: tarraxas, braço, casas, trastes, boca, cordas e cavalete', html`
    <g transform="translate(180 347)"><path class="f-acento" d="${CORPO}"/></g>
    <path class="f-marca" d="M163 74H197V300H163ZM156 14Q180 4 204 14L198 74H162Z"/>
    ${[24, 42, 60].map(y => html`<circle class="f-areia" cx="148" cy="${y}" r="6.5"/><circle class="f-areia" cx="212" cy="${y}" r="6.5"/>`)}
    <path class="l-claro" stroke-width="4" d="M163 76H197"/>
    ${[104, 130, 154, 176, 196, 214].map(y => html`<path class="l-areia" stroke-width="2" d="M163 ${y}H197"/>`)}
    <circle class="f-marca" cx="180" cy="322" r="26"/><circle class="l-areia" fill="none" stroke-width="3" cx="180" cy="322" r="32"/>
    <rect class="f-marca" x="142" y="402" width="76" height="13" rx="6.5"/>
    ${[167, 172.2, 177.4, 182.6, 187.8, 193].map((x, i) => html`<path class="l-claro" stroke-width="${(2 - i * .22).toFixed(2)}" d="M${x} 22V407"/>`)}
    ${rotulo(42, 142, 'Tarraxas', 'e')}${rotulo(118, 180, 'Casa 1', 'e')}${rotulo(142, 180, 'Casa 2', 'e')}${rotulo(322, 158, 'Boca', 'e')}
    ${rotulo(90, 197, 'Braço', 'd')}${rotulo(176, 197, 'Traste', 'd')}${rotulo(276, 193, 'Cordas', 'd')}${rotulo(408, 218, 'Cavalete', 'd')}`, 'alta');
};
/** Mão que aperta as cordas, vista da palma. */
export const mao = (canhoto = false) => quadro(300, 250, 'Dedos numerados: 1 indicador, 2 médio, 3 anelar, 4 mínimo', html`
  <g transform="${canhoto ? '' : 'translate(300 0) scale(-1 1)'}"><g fill="none" class="l-marca" stroke-linecap="round"><path stroke-width="32" d="M196 150L206 52M160 146L162 32M124 150L116 46M92 164L74 82M210 206L256 142"/>
  <path stroke-width="66" d="M124 184L180 184M132 212L176 212"/></g></g>
  ${[[206, 52, 1], [162, 32, 2], [116, 46, 3], [74, 82, 4]].map(([x, y, n]) => html`<circle class="cor-dedo d${n}" cx="${canhoto ? x : 300 - x}" cy="${y}" r="13"/><text class="num d${n}" x="${canhoto ? x : 300 - x}" y="${y + 6}">${n}</text>`)}`);

const DESENHOS = {
  violao, mao: d => mao(d.canhoto),
  postura: d => quadro(320, 250, 'Pessoa sentada com o violão apoiado na coxa, no peito e no antebraço', html`<g transform="${d.canhoto ? 'translate(320 0) scale(-1 1)' : ''}">
    <path class="f-areia" d="M92 222H214V238H92Z"/><circle class="f-marca" cx="150" cy="38" r="25"/>
    <path class="f-marca" d="M150 70C184 70 196 92 196 122V206H104V122C104 92 116 70 150 70Z"/>
    <path class="l-marca" fill="none" stroke-width="34" stroke-linecap="round" d="M120 204H196L212 236"/>
    ${violaoPequeno(140, 156, .56, 72)}
    <path class="l-marca" fill="none" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" d="M112 100L82 148L146 158"/><path class="l-marca" fill="none" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" d="M188 100L232 158L254 122"/></g>`),
  tarraxa: () => quadro(320, 170, 'Apertar a tarraxa faz o som subir; afrouxar faz o som descer', html`
    ${[[84, 'Apertar', 'o som sobe', 1], [238, 'Afrouxar', 'o som desce', 0]].map(([x, a, b, sobe]) => html`<g transform="translate(${x} 0)"><rect class="f-areia" x="-29" y="60" width="14" height="32" rx="5"/><rect class="f-marca" x="-50" y="22" width="56" height="42" rx="20"/>
      <path class="l-acento" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="${sobe ? 'M34 86V26M20 40l14-14 14 14' : 'M34 26V86M20 72l14 14 14-14'}"/>${t(0, 124, a, 'middle', 'forte')}${t(0, 148, b)}</g>`)}`),
  batida: () => quadro(320, 190, 'O polegar desce da sexta corda até a primeira', html`
    ${[0, 1, 2, 3, 4, 5].map(i => html`<path class="l-tinta" stroke-width="${(5 - i * .7).toFixed(1)}" d="M64 ${30 + i * 26}H296"/>${t(48, 35 + i * 26, CORDAS[i].ordem, 'end')}`)}
    <path class="l-acento desce" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M180 18V172M162 154l18 18 18-18"/>`),
  traste: () => quadro(320, 180, 'Dedo colado no traste soa limpo; dedo longe do traste soa abafado', html`
    ${[[0, 'Colado no traste', 'som limpo', 108], [164, 'Longe do traste', 'som abafado', 48]].map(([x, a, b, dedo], k) => html`<g transform="translate(${x} 0)"><rect class="f-marca" x="4" y="92" width="148" height="22" rx="4"/>
      <path class="f-areia" d="M18 92a7 7 0 0 1 14 0zM122 92a7 7 0 0 1 14 0z"/><path class="l-tinta" fill="none" stroke-width="3" d="M4 80L${dedo} ${88}L152 80"/>
      <path class="${k ? 'f-areia' : 'f-acento'}" d="M${dedo - 13} 30a13 13 0 0 1 26 0V74a13 13 0 0 1-26 0z"/>${t(78, 140, a, 'middle', 'forte')}${t(78, 162, b)}</g>`)}`),
  troca: (d, p) => html`<div class="de-para"><figure>${diagrama(p.de, d)}<figcaption>${ACORDES[p.de].nome}</figcaption></figure><svg class="seta" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12H36M27 3l9 9-9 9"/></svg><figure>${diagrama(p.para, d)}<figcaption>${ACORDES[p.para].nome}</figcaption></figure></div>`,
  compasso: () => quadro(320, 150, 'Quatro tempos iguais; o acorde troca no um', html`
    ${[1, 2, 3, 4].map((n, i) => html`<g class="tempo" style="animation-delay:${i * .75}s"><rect class="${i ? 'f-fraco' : 'f-acento'}" x="${8 + i * 78}" y="22" width="70" height="70" rx="20"/>${t(43 + i * 78, 67, n, 'middle', i ? 'grande' : 'grande no-acento')}</g>`)}
    ${t(43, 122, 'a troca', 'middle', 'forte')}${t(43, 142, 'cai no um')}<path class="l-tinta" fill="none" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7" d="M94 128H308"/>`),
  respira: () => quadro(320, 230, 'Pessoa de perfil: o ar entra e a barriga vai para a frente; o peito quase não se mexe', html`
    <circle class="f-marca" cx="118" cy="32" r="24"/><path class="f-marca" d="M136 28l12 9-13 6zM104 50H126V70H104z"/>
    <path class="f-marca" d="M98 66C120 58 146 70 148 96C149 112 144 120 146 140C148 168 150 196 150 226H82C82 190 76 170 76 130C76 96 80 72 98 66Z"/>
    <ellipse class="f-acento barriga" cx="142" cy="150" rx="26" ry="34"/>
    <path class="guia" d="M184 150H204M154 96H204"/>${t(210, 101, 'Peito parado', 'start')}${t(210, 147, 'Barriga', 'start', 'forte')}${t(210, 167, 'para a frente', 'start')}`),
  corpo: () => quadro(320, 290, 'Corpo em pé: queixo reto, ombros soltos, joelhos soltos, pés afastados', html`
    <circle class="f-marca" cx="112" cy="38" r="24"/><path class="f-marca" d="M112 68C146 68 156 84 156 104V168H68V104C68 84 78 68 112 68Z"/>
    <path class="l-marca" fill="none" stroke-width="18" stroke-linecap="round" d="M62 98L52 166M162 98L172 166"/><path class="l-marca" fill="none" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" d="M88 170L84 222L80 266M136 170L140 222L144 266"/>
    ${[[38, 142, 'Queixo reto'], [92, 158, 'Ombros soltos'], [222, 156, 'Joelhos soltos'], [268, 158, 'Pés afastados']].map(([y, x, s]) => html`<circle class="f-acento" cx="${x - 6}" cy="${y}" r="6"/><path class="guia" d="M${x + 4} ${y}H192"/>${t(198, y + 5, s, 'start')}`)}`),
  altura: () => quadro(320, 180, 'Som agudo vibra rápido; som grave vibra devagar', html`
    ${t(8, 46, 'Agudo', 'start', 'forte')}<path class="l-acento" fill="none" stroke-width="5" stroke-linecap="round" d="${onda(84, 312, 40, 17, 9)}"/>
    ${t(8, 136, 'Grave', 'start', 'forte')}<path class="l-marca" fill="none" stroke-width="7" stroke-linecap="round" d="${onda(84, 312, 130, 24, 3)}"/>`),
  degrau: () => quadro(320, 180, 'Notas vizinhas andam de degrau em degrau; notas distantes dão um salto', html`
    <path class="l-fraco" stroke-width="2" d="M8 132H142M178 132H312"/>
    <path class="l-marca" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9" d="M28 112L60 94L92 76L124 58M206 112L286 40"/>
    ${[[28, 112], [60, 94], [92, 76], [124, 58]].map(([x, y]) => html`<circle class="f-marca" cx="${x}" cy="${y}" r="11"/>`)}<circle class="f-acento" cx="206" cy="112" r="11"/><circle class="f-acento" cx="286" cy="40" r="11"/>
    ${t(75, 160, 'Degrau', 'middle', 'forte')}${t(245, 160, 'Salto', 'middle', 'forte')}`),
  firme: () => quadro(320, 170, 'Nota firme continua reta; sem ar, a nota cai no fim', html`
    <rect class="f-fraco" x="8" y="24" width="304" height="30" rx="15"/><path class="l-marca" fill="none" stroke-width="5" stroke-linecap="round" d="M20 39q12 -5 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0 24 0"/>${t(12, 18, 'Firme', 'start', 'forte')}
    <rect class="f-fraco" x="8" y="108" width="304" height="30" rx="15"/><path class="l-acento" fill="none" stroke-width="5" stroke-linecap="round" d="M20 123q12 -5 24 0t24 0 24 0 24 0 24 0C190 124 240 132 300 162"/>${t(12, 102, 'Faltou ar', 'start', 'forte')}`),
  vogais: () => quadro(320, 130, 'A boca muda de forma em cada vogal', html`
    ${[['i', 22, 8], ['ê', 21, 13], ['á', 20, 24], ['ô', 14, 17], ['u', 9, 10]].map(([v, rx, ry], i) => html`<g transform="translate(${36 + i * 62} 48)"><ellipse class="f-acento" rx="${rx + 6}" ry="${ry + 6}"/><ellipse class="f-marca" rx="${rx}" ry="${ry}"/>${t(0, 68, v, 'middle', 'grande')}</g>`)}`),
  encontro: () => quadro(320, 180, 'A mão bate em tempos iguais e a voz anda por cima', html`
    ${t(8, 22, 'Voz', 'start', 'forte')}${[[8, 60, 44], [58, 44, 30], [94, 52, 54], [156, 72, 40], [202, 60, 28], [236, 44, 76]].map(([x, y, w]) => html`<rect class="f-acento" x="${x}" y="${y}" width="${w}" height="15" rx="7.5"/>`)}
    ${t(8, 114, 'Mão', 'start', 'forte')}${[8, 86, 164, 242].map(x => html`<rect class="f-marca" x="${x}" y="128" width="70" height="34" rx="12"/><path class="l-claro" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M${x + 35} 136V153M${x + 28} 146l7 7 7-7"/>`)}`),
};
/** Desenho de um passo da aula. d traz as preferências da pessoa (canhoto). */
export const ilustrar = (p, d) => DESENHOS[p.imagem]?.(d, p) ?? '';
