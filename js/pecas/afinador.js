import { CORDAS, SOLTAS } from '../acordes.js';
import { mediana, nomeNota } from '../dsp.js';
import { abrir, BARULHO } from '../ouvido.js';
import { acordar, tocarCorda } from '../som.js';
import { $, falar, html, peca, repetir } from './base.js';

export default function afinador(el, _, app) {
  let ouvido = null, parar = null, fixa = null, ultimas = [], firme = 0, mostrada = -1, mudo = 0;
  const ok = new Set();
  peca(el, html`<div class="afinador">
    <div class="mostrador"><span class="alvo">Afinador</span><div class="regua"><i class="centro"></i><b class="ponteiro"></b></div><p class="ordem" aria-live="polite">Toque em Ligar e depois numa corda solta, uma por vez.</p></div>
    <div class="cordas-lista">${CORDAS.map((c, i) => html`<button data-t="corda" data-i="${i}" aria-label="Corda ${c.ordem}, ${c.nome}"><b>${c.nome}</b><small>${c.ordem}</small></button>`)}</div>
    <button class="principal" data-t="ligar">Ligar microfone</button>
    <p class="nota">Tocar no nome da corda faz ouvir a nota certa. Sem microfone, gire a tarraxa até o seu violão soar igual.</p></div>`, {
    async ligar(b) {
      if (ouvido) { desligar(); b.textContent = 'Ligar microfone'; falar($(el, '.ordem'), 'Afinador desligado.'); return; }
      b.disabled = true;
      try { ouvido = await abrir(); } finally { b.disabled = false; }
      if (!el.isConnected) return desligar();
      b.textContent = 'Desligar'; falar($(el, '.ordem'), 'Ouvindo. Toque uma corda solta.');
      parar = repetir(ouvir);
    },
    async corda(b) {
      await acordar(!!ouvido); const i = +b.dataset.i;
      fixa = i; mostrar(i); mudo = Date.now() + 1900; ultimas = []; tocarCorda(SOLTAS[i]);
      falar($(el, '.ordem'), ouvido ? `Agora toque a ${CORDAS[i].ordem} corda no seu violão.` : `Esta é a ${CORDAS[i].ordem} corda, ${CORDAS[i].nome}. Deixe a sua igual.`);
    },
  }, app);
  function mostrar(i) {
    if (mostrada !== i) { mostrada = i; firme = 0; }
    el.querySelectorAll('.cordas-lista button').forEach((b, k) => { b.classList.toggle('vez', k === i); b.classList.toggle('certa', ok.has(k)); });
    falar($(el, '.alvo'), `${CORDAS[i].ordem} corda: ${CORDAS[i].nome}`);
  }
  function ouvir() {
    if (Date.now() < mudo) return; // ainda está soando a nota do próprio app
    const r = ouvido.ler();
    if (!r || r.clareza < .88) { ultimas = []; ouvido.volume(); if (ouvido.ruido() > BARULHO) falar($(el, '.ordem'), 'Tem muito barulho em volta. Procure um lugar mais quieto ou encoste o aparelho no violão.'); return; }
    ultimas.push(r.midi); if (ultimas.length > 7) ultimas.shift();
    if (ultimas.length < 3) return;
    const m = mediana(ultimas), i = fixa ?? SOLTAS.reduce((a, s, k) => Math.abs(s - m) < Math.abs(SOLTAS[a] - m) ? k : a, 0), d = (m - SOLTAS[i]) * 100;
    if (fixa !== null && Math.abs(d) > 450) { fixa = null; return; } // a pessoa passou para outra corda
    mostrar(i);
    const certa = Math.abs(d) <= 7;
    $(el, '.ponteiro').style.left = `${50 + Math.max(-50, Math.min(50, d / 2)) * .94}%`;
    $(el, '.mostrador').classList.toggle('certa', certa);
    firme = certa ? firme + 1 : 0;
    if (firme === 12) { ok.add(i); if (ok.size === 6) app.marcar('afinador'); mostrar(i); navigator.vibrate?.(30); }
    falar($(el, '.ordem'), certa ? ok.size === 6 ? 'As seis cordas estão afinadas. Pode tocar.' : 'Afinada. Passe para a próxima corda.'
      : Math.abs(d) > 250 ? `Está em ${nomeNota(m)}, longe do certo. ${d < 0 ? 'Aperte' : 'Afrouxe'} bem devagar.`
      : d < 0 ? 'Está grave. Aperte a tarraxa: o som precisa subir.' : 'Está aguda. Afrouxe a tarraxa: o som precisa descer.');
  }
  function desligar() { parar?.(); ouvido?.fechar(); ouvido = parar = null; }
  return desligar;
}
