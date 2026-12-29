// Ajuda comum às peças interativas. Uma peça é montar(el, props, app) e devolve a função que a desliga.
import { html } from '../html.js';
import { viva } from '../pratica.js';
export const $ = (el, s) => el.querySelector(s);
/** Desenha e liga os toques: data-t="nome" chama toques.nome(botão). Erros viram aviso na tela. */
export function peca(el, conteudo, toques, app) {
  el.innerHTML = conteudo;
  el.onclick = async e => {
    const b = e.target.closest('[data-t]'); if (!b || !el.contains(b) || b.disabled) return;
    try { await toques[b.dataset.t]?.(b); } catch (erro) { app.avisar(erro.message, true); }
  };
}
/** Repete uma leitura do microfone a cada 35 ms até ser desligada. */
export const repetir = (faz, ms = 35) => { const r = setInterval(() => { viva(); faz(); }, ms); return () => clearInterval(r); };
export const falar = (el, t) => { if (el.textContent !== t) el.textContent = t; };
export { html };
