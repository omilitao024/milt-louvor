// Primeira abertura: quem é a pessoa, quanto tempo tem por dia, mão e voz.
import { SOLTAS } from '../acordes.js';
import * as guarda from '../guarda.js';
import { html } from '../html.js';
import { VOZES } from '../musicas.js';
import { acordar, tocarCorda } from '../som.js';

/** Seis cordas que tocam ao passar o dedo. */
function ligarCordas(raiz) {
  const tela = raiz.querySelector('.harpa'); if (!tela) return;
  const c = tela.getContext('2d'), forca = SOLTAS.map(() => 0), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, sol = [43, 47, 50, 55, 59, 67], css = getComputedStyle(tela), cor = n => css.getPropertyValue(n).trim();
  let quadro = 0, antes = null; const y = i => tela.clientHeight * (.17 + i * .132);
  function desenhar(t = 0) {
    const L = tela.clientWidth, A = tela.clientHeight, k = devicePixelRatio || 1; if (!L) return;
    if (tela.width !== Math.round(L * k)) { tela.width = L * k; tela.height = A * k; }
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, L, A); c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const amp = calmo ? 0 : forca[i]; c.strokeStyle = cor(forca[i] > 1.5 ? '--acento' : i < 3 ? '--areia' : '--creme'); c.lineWidth = 5 - i * .65; c.beginPath();
      for (let x = -4; x <= L + 4; x += 6) { const p = x / L, v = Math.sin(p * Math.PI) * Math.sin(p * Math.PI * (2 + i % 3) * 2 + t * .045 * (1 + i * .12)) * amp; x < 0 ? c.moveTo(x, y(i) + v) : c.lineTo(x, y(i) + v); }
      c.stroke(); forca[i] *= .955;
    }
    quadro = forca.some(f => f > .15) ? requestAnimationFrame(desenhar) : 0;
  }
  const toca = i => { forca[i] = 12; tocarCorda(sol[i], undefined, .42); if (!quadro) quadro = requestAnimationFrame(desenhar); };
  const onde = e => e.clientY - tela.getBoundingClientRect().top;
  tela.onpointerdown = async e => { const p = onde(e); antes = p; await acordar(); const i = SOLTAS.map((_, n) => n).reduce((a, n) => Math.abs(y(n) - p) < Math.abs(y(a) - p) ? n : a, 0); if (Math.abs(y(i) - p) < 16) toca(i); };
  tela.onpointermove = e => { if (antes === null || (e.pointerType === 'mouse' && !e.buttons)) return; const p = onde(e); for (let i = 0; i < 6; i++) if ((y(i) - antes) * (y(i) - p) < 0) toca(i); antes = p; };
  tela.onpointerup = tela.onpointercancel = tela.onpointerleave = () => { antes = null; };
  tela.onkeydown = async e => { const i = +e.key - 1; if (i >= 0 && i < 6) { await acordar(); toca(5 - i); } };
  const obs = new ResizeObserver(() => desenhar()); obs.observe(tela);
  return () => { cancelAnimationFrame(quadro); obs.disconnect(); };
}
const escolha = (acao, atual, itens) => html`<div class="escolha">${itens.map(([v, n]) => html`<button data-acao="${acao}" data-v="${v}" aria-pressed="${String(atual) === String(v)}">${n}</button>`)}</div>`;
export default {
  cheia: true,
  ligar(raiz, app) { const nome = raiz.querySelector('#nome'); if (nome) { nome.oninput = () => { app.dados.nome = nome.value.trim().slice(0, 24); }; nome.onkeydown = e => { if (e.key === 'Enter') raiz.querySelector('.principal').click(); }; } return ligarCordas(raiz); },
  desenhar: ({ estado, dados: d }) => html`<div class="entrada" data-passo="${estado.passo ?? 1}"><img class="logo" src="marca/logo/horizontal-creme.svg" alt="Milt Louvor">
    ${estado.falhou ? html`<section><h1>Seu progresso não abriu</h1><p>Ele continua guardado. Confira a internet e tente de novo.</p><button class="principal" data-acao="denovo">Tentar de novo</button><button class="discreto" data-acao="seguir">Continuar sem guardar</button></section>`
      : estado.passo === 2 ? html`<section><h1>Vamos nos conhecer</h1>
        <label>Como posso chamar você?<input id="nome" type="text" maxlength="24" autocomplete="given-name" placeholder="Seu primeiro nome" value="${d.nome}"></label>
        <fieldset><legend>Quanto tempo por dia você tem?</legend>${escolha('meta', d.meta, [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min']])}</fieldset>
        <button class="principal" data-acao="passo" data-v="3">Continuar</button></section>`
      : estado.passo === 3 ? html`<section><h1>Sua mão e sua voz</h1>
        <fieldset><legend>Você escreve com qual mão?</legend>${escolha('mao', d.canhoto ? 1 : '', [['', 'Direita'], [1, 'Esquerda']])}</fieldset>
        <fieldset><legend>Sua voz falando é mais…</legend>${escolha('voz', d.voz.tipo, [['grave', 'Grave'], ['aguda', 'Aguda']])}</fieldset>
        <button class="principal" data-acao="comecar">Abrir minhas aulas</button></section>`
      : html`<canvas class="harpa" tabindex="0" role="img" aria-label="Seis cordas de violão. Passe o dedo para tocar, ou use as teclas de 1 a 6."></canvas>
        <section><h1>Sua música começa aqui</h1><p>Violão e canto do zero, com um app que escuta você e mostra o que ajustar.</p><button class="principal" data-acao="passo" data-v="2">Começar</button><p class="toque">Passe o dedo nas cordas</p></section>`}</div>`,
  acoes: {
    passo: ({ v }, app) => app.ir('entrada', { passo: +v }), denovo: (_, app) => app.iniciar(),
    seguir: (_, app) => { app.pronto = true; app.ir(app.dados.comecou ? 'inicio' : 'entrada', {}, { troca: true }); },
    meta: ({ v }, app) => { app.dados.meta = +v; app.desenhar(); }, mao: ({ v }, app) => { app.dados.canhoto = !!v; app.desenhar(); },
    voz: ({ v }, app) => { app.dados.voz = { tipo: v, ...VOZES[v], medida: false }; app.desenhar(); },
    async comecar(_, app) { app.dados.comecou = guarda.hoje(); if (!guarda.noClaude) navigator.storage?.persist?.(); await app.salvar(); app.profundidade = 0; app.ir('inicio', {}, { troca: true }); },
  },
};
