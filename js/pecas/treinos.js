// Exercícios curtos sem instrumento: perguntas, lista de conferência, achar a corda, pulso, ouvido e nota longa.
import { CORDAS, SOLTAS } from '../acordes.js';
import { mediana, nomeNota } from '../dsp.js';
import { abrir } from '../ouvido.js';
import { acordar, agora, calar, cantar, clique, Relogio, tocarCorda } from '../som.js';
import { $, falar, html, peca, repetir } from './base.js';

/** perguntas: [[texto, opções, índice certo]]. Só marca como feito quando todas saem certas de primeira. */
export function quiz(el, { chave, perguntas }, app) {
  let k = 0, erros = 0, travado = false, vez = null;
  const desenha = () => { const p = perguntas[k];
    peca(el, p ? html`<div class="quiz"><p class="conta">Pergunta ${k + 1} de ${perguntas.length}</p><h3>${p[0]}</h3><div class="botoes">${p[1].map((o, i) => html`<button class="opcao" data-t="op" data-i="${i}">${o}</button>`)}</div><p class="ordem" aria-live="polite"></p></div>`
      : html`<div class="quiz"><h3>${erros ? `${perguntas.length - erros} de ${perguntas.length} certas de primeira` : 'Tudo certo de primeira'}</h3><p class="ordem" aria-live="polite">${erros ? 'Refaça para fixar as que escaparam.' : 'Pode seguir.'}</p><button data-t="refaz">Responder de novo</button></div>`, {
      op(b) { if (travado) return; const certa = perguntas[k][2], ok = +b.dataset.i === certa; travado = true; if (!ok) erros++;
        b.classList.add(ok ? 'certa' : 'errada'); if (!ok) el.querySelector(`[data-i="${certa}"]`).classList.add('certa');
        falar($(el, '.ordem'), ok ? 'Certo.' : `A resposta é “${perguntas[k][1][certa]}”.`);
        vez = setTimeout(() => { travado = false; k++; if (k === perguntas.length && !erros) app.marcar(`quiz-${chave}`); desenha(); }, ok ? 800 : 2200); },
      refaz() { k = erros = 0; desenha(); },
    }, app); };
  desenha(); return () => clearTimeout(vez);
}
export function lista(el, { itens }, app) {
  peca(el, html`<div class="conferir">${itens.map(i => html`<label class="marcar"><input type="checkbox"><span>${i}</span></label>`)}</div>`, {}, app);
}
export function acheCorda(el, _, app) {
  const ordem = [5, 0, 3, 1, 4, 2].sort(() => Math.random() - .5); let k = 0, erros = 0;
  peca(el, html`<div><h3 class="alvo"></h3><div class="seis">${CORDAS.map((c, i) => html`<button data-t="toca" data-i="${i}" aria-label="Corda na posição ${i + 1} de cima para baixo"><i style="height:${6 - i * .85}px"></i></button>`)}</div><p class="ordem" aria-live="polite">A de cima é a mais perto do seu queixo.</p></div>`, {
    async toca(b) { await acordar(); const i = +b.dataset.i; tocarCorda(SOLTAS[i]); if (k >= 6) { k = erros = 0; return pede(); }
      if (i !== ordem[k]) { erros++; return falar($(el, '.ordem'), `Essa é a ${CORDAS[i].ordem}, ${CORDAS[i].nome}. Tente de novo.`); }
      k++; if (k < 6) { falar($(el, '.ordem'), 'Isso.'); return pede(); }
      falar($(el, '.alvo'), erros ? `Terminou com ${erros} ${erros === 1 ? 'erro' : 'erros'}` : 'As seis, sem errar'); falar($(el, '.ordem'), 'Toque em qualquer corda para repetir.'); if (!erros) app.marcar('quiz-cordas'); },
  }, app);
  const pede = () => falar($(el, '.alvo'), `Toque na ${CORDAS[ordem[k]].ordem} corda`); pede();
  return calar;
}
/** Oito tempos com som e oito em silêncio. Mede quanto a pessoa se afasta do pulso. */
export function pulso(el, { bpm = 72 }, app) {
  let r = null, toques = [], quadro = 0;
  peca(el, html`<div class="pulso"><button class="tambor" data-t="bate">Começar</button><p class="ordem" aria-live="polite">Toque no círculo para começar. Oito tempos com som, oito sem.</p></div>`, {
    async bate() { if (r) return toques.push(r.batida()); await acordar(); comecar(); },
  }, app);
  // Toque marcado no apertar, e não no soltar: é mais exato.
  const antes = el.onclick; el.onclick = e => { if (!r) antes(e); }; el.onpointerdown = e => { if (r && e.target.closest('.tambor')) bateu(); }; el.onkeydown = e => { if (r && !e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); bateu(); } };
  const bateu = () => { toques.push(r.batida()); const t = $(el, '.tambor'); t.classList.remove('bate'); void t.offsetWidth; t.classList.add('bate'); };
  function comecar() {
    toques = []; const ev = []; for (let b = -4; b < 8; b++) ev.push({ b, faz: t => clique(t, b % 4 === 0) });
    r = new Relogio({ bpm, eventos: ev, comeco: -4, fim: 16.4, aoFim: fim }).iniciar();
    const anda = () => { if (!r) return; const b = Math.floor(r.batida()); falar($(el, '.tambor'), b < 0 ? String(Math.max(1, -b)) : b < 8 ? 'Com o som' : 'Sozinho'); falar($(el, '.ordem'), b < 0 ? 'Prepare-se…' : b < 8 ? 'Toque junto com cada clique.' : 'O som parou. Continue igual.'); quadro = requestAnimationFrame(anda); }; anda();
  }
  function fim() {
    r = null; cancelAnimationFrame(quadro); falar($(el, '.tambor'), 'De novo');
    const sos = toques.filter(b => b > 7.5 && b < 16), spb = 60 / bpm;
    if (sos.length < 6) return falar($(el, '.ordem'), `Contei ${sos.length} toques na parte em silêncio. Preciso de pelo menos seis para medir.`);
    const vaos = sos.slice(1).map((b, i) => b - sos[i]), ritmo = mediana(vaos), des = Math.round(mediana(vaos.map(v => Math.abs(v - 1))) * spb * 1000);
    const firme = Math.abs(ritmo - 1) < .06 && des < 60; if (firme) app.marcar('pulso');
    falar($(el, '.ordem'), firme ? `Tempo firme: diferença média de ${des} milésimos de segundo.` : Math.abs(ritmo - 1) >= .06 ? ritmo < 1 ? 'Sozinho, você correu. Conte em voz alta e respire.' : 'Sozinho, você foi ficando para trás. Conte em voz alta.' : 'Um toque saiu mais cedo, outro mais tarde. Deixe o pé marcar também.');
  }
  return () => { r?.parar(); r = null; cancelAnimationFrame(quadro); };
}
const MODOS = {
  direcao: { opcoes: ['Subiu', 'Desceu', 'Ficou igual'], sorteia: () => { const r = Math.floor(Math.random() * 3), d = 2 + Math.floor(Math.random() * 6); return { salto: [d, -d, 0][r], r }; } },
  distancia: { opcoes: ['Degrau', 'Salto'], sorteia: () => { const r = Math.floor(Math.random() * 2), d = r ? 5 + Math.floor(Math.random() * 5) : 1 + Math.floor(Math.random() * 2); return { salto: Math.random() < .5 ? d : -d, r }; } } };
/** Percepção: duas notas, uma pergunta, oito vezes. */
export function ouvidoTreino(el, { modo }, app) {
  const m = MODOS[modo], total = 8; let k = 0, certas = 0, atual = null, base = 0, travado = true, vez = null;
  peca(el, html`<div class="quiz"><p class="conta">Toque em Ouvir para começar</p><button class="principal" data-t="ouvir">Ouvir</button><div class="botoes ${m.opcoes.length === 3 ? 'tres' : 'lado'}">${m.opcoes.map((o, i) => html`<button class="opcao" data-t="op" data-i="${i}">${o}</button>`)}</div><p class="ordem" aria-live="polite"></p></div>`, {
    async ouvir(b) { await acordar(); if (k >= total) k = certas = 0; if (!atual) { atual = m.sorteia(); base = 57 + Math.floor(Math.random() * 7); el.querySelectorAll('.opcao').forEach(x => x.classList.remove('certa', 'errada')); falar($(el, '.ordem'), ''); }
      calar(); const t = agora() + .15; cantar(base, t, .8); cantar(base + atual.salto, t + .95, .8); travado = false; b.textContent = 'Ouvir de novo'; falar($(el, '.conta'), `${k + 1} de ${total}`); },
    op(b) { if (travado) return falar($(el, '.ordem'), 'Ouça antes de responder.'); travado = true; const ok = +b.dataset.i === atual.r; if (ok) certas++; k++;
      b.classList.add(ok ? 'certa' : 'errada'); if (!ok) el.querySelector(`[data-i="${atual.r}"]`).classList.add('certa');
      falar($(el, '.ordem'), ok ? 'Certo.' : `Era “${m.opcoes[atual.r].toLowerCase()}”.`); atual = null;
      const o = $(el, '[data-t=ouvir]');
      if (k < total) o.textContent = 'Próxima'; else { o.textContent = 'Fazer mais oito'; falar($(el, '.conta'), `${certas} de ${total} certas`); falar($(el, '.ordem'), certas >= 6 ? 'Seu ouvido já percebe a diferença.' : 'Normal no começo. Repita amanhã e compare.'); if (certas >= 6) app.marcar(`ouvido-${modo}`); } },
  }, app);
  return () => { clearTimeout(vez); calar(); };
}
/** Segurar uma nota: desenha a linha da voz e mede o quanto ela balança e cai. */
export function sustentar(el, { segundos = 6 }, app) {
  const alvo = Math.round((app.dados.voz.min + app.dados.voz.max) / 2); let o = null, parar = null, linha = [], ini = 0, ultima = 0, mudo = 0;
  peca(el, html`<div class="uma-nota"><canvas class="reta" role="img" aria-label="Linha da sua voz ao longo do tempo"></canvas><p class="ordem" aria-live="polite">Ouça a nota, respire e cante “ô” até a barra encher.</p><div class="botoes lado"><button data-t="ouvir">Ouvir ${nomeNota(alvo)}</button><button class="principal" data-t="liga">Cantar e medir</button></div></div>`, {
    async ouvir() { await acordar(!!o); cantar(alvo, undefined, 1.5); mudo = Date.now() + 1700; },
    async liga(b) { if (o) return desligar(); o = await abrir(); if (!el.isConnected) return desligar(); b.textContent = 'Parar'; linha = []; ini = 0; cantar(alvo, undefined, 1.2); mudo = Date.now() + 1450; falar($(el, '.ordem'), 'Escute…'); parar = repetir(ouvir); },
  }, app);
  const tela = $(el, 'canvas');
  function pinta() {
    const L = tela.clientWidth, A = tela.clientHeight, k = devicePixelRatio || 1, c = tela.getContext('2d'), s = getComputedStyle(el), cor = n => s.getPropertyValue(n).trim(); if (!L) return;
    tela.width = L * k; tela.height = A * k; c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = cor('--faixa'); c.beginPath(); c.roundRect(10, A / 2 - 17, L - 20, 34, 17); c.fill();
    if (!linha.length) return; const centro = mediana(linha.slice(0, 12).map(x => x.m)); c.strokeStyle = cor('--voz'); c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath();
    linha.forEach((x, i) => { const px = 18 + Math.min(1, x.t / segundos) * (L - 36), py = Math.max(6, Math.min(A - 6, A / 2 - (x.m - centro) * 34)); i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke();
  }
  const obs = new ResizeObserver(pinta); obs.observe(tela);
  function ouvir() {
    const t = Date.now(); if (t < mudo) return; const r = o.ler(2048);
    if (!r) { if (!ini) return falar($(el, '.ordem'), 'Sua vez: “ô”.'); if (t - ultima > 450) return fim(); return; }
    if (!ini) ini = t; ultima = t; linha.push({ t: (t - ini) / 1000, m: r.midi }); pinta(); falar($(el, '.ordem'), `${Math.floor((t - ini) / 1000)} segundos`);
    if (t - ini >= segundos * 1000) fim();
  }
  function fim() {
    desligar(); const dura = linha.at(-1)?.t ?? 0; if (dura < 1.5) return falar($(el, '.ordem'), 'Ouvi pouco tempo de voz para medir. Tente de novo, mais perto do microfone.');
    const miolo = linha.filter(x => x.t > .3), centro = mediana(miolo.map(x => x.m)), balanco = Math.round(mediana(miolo.map(x => Math.abs(x.m - centro))) * 100), queda = Math.round((mediana(miolo.slice(-10).map(x => x.m)) - mediana(miolo.slice(0, 10).map(x => x.m))) * 100);
    const inteira = dura >= segundos - .3, reta = balanco <= 25 && Math.abs(queda) <= 40; if (inteira && reta) app.marcar('sustentar');
    falar($(el, '.ordem'), `${dura.toFixed(1).replace('.', ',')} segundos. ${!reta ? queda < -40 ? 'A nota caiu no fim: guarde mais ar.' : queda > 40 ? 'A nota subiu no fim: solte a garganta.' : 'A linha balançou. Solte o ar mais devagar.' : inteira ? 'Firme do começo ao fim.' : 'Firme, mas acabou antes. Puxe mais ar embaixo.'}`);
  }
  function desligar() { parar?.(); o?.fechar(); o = parar = null; if (el.isConnected) $(el, '[data-t=liga]').textContent = 'Cantar e medir'; }
  return () => { desligar(); obs.disconnect(); };
}
