// Peças pequenas: cordas para tocar, metrônomo, respiração e cronômetro de aquecimento.
import { CORDAS, SOLTAS } from '../acordes.js';
import { acordar, agora, calar, cantar, clique, dedilhar, Relogio, tocarCorda } from '../som.js';
import { viva } from '../pratica.js';
import { $, falar, html, peca } from './base.js';

export function cordas(el, _, app) {
  peca(el, html`<div class="seis">${CORDAS.map((c, i) => html`<button data-t="toca" data-i="${i}"><small>${c.ordem}</small><i style="height:${6 - i * .85}px"></i><b>${c.nome}</b></button>`)}</div>`, {
    async toca(b) { await acordar(); tocarCorda(SOLTAS[+b.dataset.i]); const i = $(b, 'i'); i.classList.remove('vibra'); void i.offsetWidth; i.classList.add('vibra'); },
  }, app);
  return calar;
}

export const BATIDAS = {
  lenta: { nome: 'Uma por acorde', golpes: [[0, 'd']] },
  marcada: { nome: 'Uma por tempo', golpes: [[0, 'd'], [1, 'd'], [2, 'd'], [3, 'd']] },
  completa: { nome: 'Baixo e cima', golpes: [[0, 'd'], [1, 'd'], [1.5, 'u'], [2.5, 'u'], [3, 'd'], [3.5, 'u']] },
};
export const setas = nome => html`<div class="setas" aria-label="Batida: ${BATIDAS[nome].golpes.map(g => g[1] === 'd' ? 'baixo' : 'cima').join(', ')}">${Array.from({ length: 8 }, (_, i) => {
  const g = BATIDAS[nome].golpes.find(x => x[0] === i / 2);
  return html`<span data-m="${i / 2}" class="${g ? '' : 'vazia'}"><svg viewBox="0 0 20 28" aria-hidden="true">${g ? html`<path d="${g[1] === 'd' ? 'M10 3V24M3 17l7 7 7-7' : 'M10 25V4M3 11l7-7 7 7'}"/>` : ''}</svg><small>${i % 2 ? 'e' : i / 2 + 1}</small></span>`; })}</div>`;

export function metronomo(el, { bpm = 60, batida = null, acorde = 'Em' }, app) {
  let r = null, quadro = 0, batidas = [];
  peca(el, html`<div class="metronomo">${batida ? setas(batida) : html`<div class="setas so">${[0, 1, 2, 3].map(i => html`<span data-m="${i}"><small>${i + 1}</small></span>`)}</div>`}
    <div class="ritmo"><button data-t="menos" aria-label="Mais devagar">−</button><p><b>${bpm}</b> batidas por minuto</p><button data-t="mais" aria-label="Mais rápido">+</button></div>
    ${batida ? '' : html`<button class="discreto" data-t="bate">Bater aqui para achar a velocidade</button>`}<button class="principal" data-t="liga">Começar</button></div>`, {
    menos: () => mudar(-4), mais: () => mudar(4),
    bate() { const t = Date.now(); if (t - (batidas.at(-1) ?? 0) > 2000) batidas = []; batidas.push(t); if (batidas.length > 6) batidas.shift(); if (batidas.length >= 3) mudar(Math.round(60000 / ((t - batidas[0]) / (batidas.length - 1))) - bpm); },
    async liga() { if (r) return desligar(); await acordar(); comecar(); },
  }, app);
  const mudar = d => { bpm = Math.max(40, Math.min(160, bpm + d)); falar($(el, '.ritmo b'), String(bpm)); if (r) { r.parar(); comecar(); } };
  function comecar() {
    const eventos = [], compassos = 400;
    for (let c = 0; c < compassos; c++) {
      for (let i = 0; i < 4; i++) eventos.push({ b: c * 4 + i, faz: t => clique(t, i === 0) });
      if (batida && c > 0) for (const [b, lado] of BATIDAS[batida].golpes) eventos.push({ b: c * 4 + b, faz: t => dedilhar(acorde, t, { sobe: lado === 'u', volume: lado === 'u' ? .16 : .24 }) });
    }
    r = new Relogio({ bpm, eventos, fim: compassos * 4, aoFim: desligar }).iniciar();
    $(el, '[data-t=liga]').textContent = 'Parar'; cancelAnimationFrame(quadro);
    const anda = () => { if (!r) return; const m = Math.floor((((r.batida() % 4) + 4) % 4) * 2) / 2;
      el.querySelectorAll('[data-m]').forEach(s => s.classList.toggle('vez', batida ? +s.dataset.m === m : +s.dataset.m === Math.floor(m))); quadro = requestAnimationFrame(anda); };
    anda();
  }
  function desligar() { r?.parar(); r = null; cancelAnimationFrame(quadro); if (el.isConnected) { $(el, '[data-t=liga]').textContent = 'Começar'; el.querySelectorAll('.vez').forEach(s => s.classList.remove('vez')); } }
  return desligar;
}

/** Círculo que cresce e diminui no ritmo da respiração. */
export function respirar(el, { entra = 4, segura = 2, solta = 8, vezes = 5, som = 'sss' }, app) {
  let relogio = null;
  peca(el, html`<div class="respirar"><div class="bola"><i></i><p><b>Pronto?</b><span></span></p></div><button class="principal" data-t="liga">Começar</button></div>`, {
    liga() { if (relogio) return desligar(); let ciclo = 0; $(el, '[data-t=liga]').textContent = 'Parar';
      const fases = [['Puxe o ar', entra, 1], ['Segure', segura, 1], [`Solte: ${som}`, solta, .42]].filter(f => f[1]);
      const fase = (k, falta) => {
        const [nome, dura, tamanho] = fases[k];
        if (falta === dura) { const i = $(el, '.bola i'); i.style.transitionDuration = `${dura}s`; i.style.transform = `scale(${tamanho})`; }
        falar($(el, '.bola b'), nome); viva(); falar($(el, '.bola span'), String(falta));
        relogio = setTimeout(() => {
          if (falta > 1) return fase(k, falta - 1);
          if (k + 1 < fases.length) return fase(k + 1, fases[k + 1][1]);
          if (++ciclo < vezes) return fase(0, fases[0][1]);
          desligar(); falar($(el, '.bola b'), 'Muito bem'); falar($(el, '.bola span'), '');
        }, 1000);
      };
      fase(0, fases[0][1]); },
  }, app);
  function desligar() { clearTimeout(relogio); relogio = null; if (el.isConnected) { $(el, '[data-t=liga]').textContent = 'Começar'; $(el, '.bola i').style.transform = ''; falar($(el, '.bola b'), 'Pronto?'); falar($(el, '.bola span'), ''); } }
  return desligar;
}

const AQUECIMENTO = [['Lábios vibrando', 'Como motor de barquinho: brrr. Sem força.', 40], ['Hmm de boca fechada', 'Sinta o nariz e os lábios formigarem.', 30], ['Sirene', '“Uuu”, do grave ao agudo e de volta, escorregando.', 30], ['Cinco notas', '“Mi, mi, mi” subindo e descendo com o som.', 45, [0, 2, 4, 5, 7, 5, 4, 2, 0]]];
/** Aquecimento: cada exercício tem um tempo e, se quiser, um som para acompanhar. */
export function aquecer(el, { itens = AQUECIMENTO }, app) {
  let relogio = null;
  peca(el, html`<ol class="aquecer">${itens.map(([nome, como, seg], i) => html`<li><div><b>${nome}</b><p>${como}</p></div><button data-t="vai" data-i="${i}" data-s="${seg}" aria-label="Começar ${nome}, ${seg} segundos">${seg} s</button></li>`)}</ol>`, {
    async vai(b) {
      const era = b.classList.contains('vez'); parar(); if (era) return;
      await acordar(); const item = itens[+b.dataset.i], base = Math.round((app.dados.voz.min + app.dados.voz.max) / 2) - 5; let s = item[2]; b.classList.add('vez');
      if (item[3]) for (let t = 0, k = 0; t + 2 < s; t += item[3].length * .6 + 1, k++) item[3].forEach((n, i) => cantar(base + n + k % 4, agora() + .1 + t + i * .6, .56, .14));
      b.textContent = `${s} s`;
      relogio = setInterval(() => { b.textContent = `${--s} s`; if (s <= 0) { parar(); b.classList.add('certa'); b.textContent = 'Feito'; } }, 1000);
    },
  }, app);
  function parar() { clearInterval(relogio); calar(); el.querySelectorAll('.vez').forEach(b => { b.classList.remove('vez'); b.textContent = `${b.dataset.s} s`; }); }
  return parar;
}
