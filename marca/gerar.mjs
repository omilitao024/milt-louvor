// Desenha todas as versões do logo a partir das mesmas formas. Rode: node marca/gerar.mjs
// O nome é a fonte Gabarito já convertida em contorno (marca/nome.json), então o arquivo não depende de fonte instalada.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const pasta = new URL('.', import.meta.url).pathname;
mkdirSync(pasta + 'logo', { recursive: true });
const N = JSON.parse(readFileSync(pasta + 'nome.json', 'utf8'));
export const VERDE = '#123F3A', CREME = '#F6F2E9', TERRACOTA = '#D58A62', GRAFITE = '#242B29';

// Símbolo em 120 x 120: a palheta, a onda do som (que desenha o M de Milt) e o ponto da voz.
// A onda e o ponto são recortes de verdade (marca/simbolo.json): o fundo aparece por dentro. Numa cor só, o ponto fica vazado.
const S = JSON.parse(readFileSync(pasta + 'simbolo.json', 'utf8'));
export const simbolo = (cor, ponto = TERRACOTA) => `<path fill="${cor}" fill-rule="evenodd" d="${S.palheta}"/>` + (ponto === cor ? '' : `<path fill="${ponto}" d="${S.ponto}"/>`);
const ESPACO = 24, LARGO = N.larguraMilt + ESPACO + N.larguraLouvor, ALTO = N.caixaAlta;
/** Nome numa linha; a origem é o canto de cima à esquerda da letra maiúscula. */
export const nome = cor => `<g fill="${cor}" transform="translate(0 ${ALTO.toFixed(2)})"><path d="${N.milt}"/><path transform="translate(${(N.larguraMilt + ESPACO).toFixed(2)} 0)" d="${N.louvor}"/></g>`;

const r = v => Math.round(v * 100) / 100;
const svg = (l, a, dentro, fundo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(l)} ${r(a)}" role="img" aria-label="Milt Louvor">${fundo ? `<rect width="${l}" height="${a}" fill="${fundo}"/>` : ''}${dentro}</svg>\n`;
const em = (x, y, k, d) => `<g transform="translate(${r(x)} ${r(y)}) scale(${r(k * 100) / 100})">${d}</g>`;
const kH = .8, kV = .56;
const horizontal = (c, b) => [122 + LARGO * kH + 6, 120, em(-6, 0, 1, simbolo(c, b)) + em(122, 60 - ALTO * kH / 2, kH, nome(c))];
const vertical = (c, b) => [LARGO * kV + 12, 190, em((LARGO * kV + 12) / 2 - 60, 0, 1, simbolo(c, b)) + em(6, 142, kV, nome(c))];
const icone = (fundo, cor, boca, margem) => svg(512, 512, em(margem, margem, (512 - 2 * margem) / 120, simbolo(cor, boca)), fundo);

const grava = (n, t) => writeFileSync(`${pasta}logo/${n}.svg`, t);
for (const [sufixo, cor, boca] of [['verde', VERDE, TERRACOTA], ['creme', CREME, TERRACOTA], ['mono-verde', VERDE, VERDE], ['mono-creme', CREME, CREME], ['mono-preto', '#000000', '#000000'], ['mono-branco', '#FFFFFF', '#FFFFFF']]) {
  grava(`simbolo-${sufixo}`, svg(120, 120, simbolo(cor, boca)));
  grava(`horizontal-${sufixo}`, svg(...horizontal(cor, boca)));
  grava(`vertical-${sufixo}`, svg(...vertical(cor, boca)));
  if (sufixo !== 'mono-verde' && sufixo !== 'mono-creme') grava(`nome-${sufixo}`, svg(LARGO + 6, ALTO + 6, em(0, 3, 1, nome(cor))));
}
grava('icone', icone(VERDE, CREME, TERRACOTA, 86));
grava('icone-recorte', icone(VERDE, CREME, TERRACOTA, 128));
grava('icone-claro', icone(CREME, VERDE, TERRACOTA, 86));
