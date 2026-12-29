// Acertar uma nota de cada vez, e descobrir até onde a voz vai.
import { mediana, nomeNota } from '../dsp.js';
import { abrir } from '../ouvido.js';
import { acordar, cantar } from '../som.js';
import { $, falar, html, peca, repetir } from './base.js';

export default function nota(el, { graus = [0, 2, -2, 3, 0] }, app) {
  const base = Math.round((app.dados.voz.min + app.dados.voz.max) / 2) - 2; let ouvido = null, parar = null, k = 0, mudo = 0, dentro = 0, lidas = [];
  peca(el, html`<div class="uma-nota"><div class="altura"><i class="faixa-certa"></i><b class="voz" hidden></b><span class="cima">agudo</span><span class="baixo">grave</span><strong></strong></div>
    <div class="passos-nota">${graus.map(() => html`<i></i>`)}</div><p class="ordem" aria-live="polite">Ouça a nota e cante “ô”, longo, na mesma altura.</p>
    <div class="botoes lado"><button data-t="ouvir">Ouvir a nota</button><button class="principal" data-t="liga">Cantar e corrigir</button></div></div>`, {
    async ouvir() { await acordar(!!ouvido); toca(); },
    async liga(b) { if (ouvido) return desligar(); if (k >= graus.length) { k = 0; pinta(); } ouvido = await abrir(); if (!el.isConnected) return desligar(); b.textContent = 'Parar'; toca(); parar = repetir(ouvir); },
  }, app);
  const alvo = () => base + graus[k], fala = t => falar($(el, '.ordem'), t);
  const toca = () => { cantar(alvo(), undefined, 1.5); mudo = Date.now() + 1750; lidas = []; dentro = 0; if (ouvido) fala('Escute…'); };
  const pinta = () => { falar($(el, '.altura strong'), k < graus.length ? nomeNota(alvo()) : ''); el.querySelectorAll('.passos-nota i').forEach((i, n) => { i.className = n < k ? 'certa' : n === k ? 'vez' : ''; }); };
  pinta();
  function ouvir() {
    if (Date.now() < mudo) return; const r = ouvido.ler(2048), v = $(el, '.voz');
    if (!r) { lidas = []; dentro = Math.max(0, dentro - 1); v.hidden = true; fala('Sua vez: “ô”.'); return; }
    lidas.push(r.midi); if (lidas.length > 5) lidas.shift(); let d = mediana(lidas) - alvo(); d -= 12 * Math.round(d / 12);
    v.hidden = false; v.style.top = `${50 - Math.max(-6, Math.min(6, d)) * 7.4}%`;
    const certa = Math.abs(d) <= .5; $(el, '.altura').classList.toggle('certa', certa); dentro = certa ? dentro + 1 : Math.max(0, dentro - 2);
    fala(certa ? 'É essa. Segure…' : `${Math.abs(d) > 2 ? 'Longe ainda.' : 'Quase.'} ${d > 0 ? 'Desça a voz.' : 'Suba a voz.'}`);
    if (dentro < 28) return;
    k++; dentro = 0; navigator.vibrate?.(30); pinta(); v.hidden = true;
    if (k < graus.length) { fala('Acertou. Lá vem outra.'); mudo = Date.now() + 900; setTimeout(() => ouvido && toca(), 700); }
    else { desligar(); fala('Você acertou todas. Seu ouvido e sua voz já conversam.'); app.marcar('nota'); }
  }
  function desligar() { parar?.(); ouvido?.fechar(); ouvido = parar = null; if (el.isConnected) { $(el, '[data-t=liga]').textContent = 'Cantar e corrigir'; $(el, '.voz').hidden = true; } }
  return desligar;
}

export function extensao(el, _, app) {
  let fase = 'tipo', atual = 0, achado = {};
  const desenha = () => {
    const v = app.dados.voz, pronta = fase === 'fim';
    peca(el, html`<div class="extensao"><p class="ordem" aria-live="polite">${fase === 'tipo' ? 'Sua voz falando está mais perto de qual?' : fase === 'desce' ? 'Vamos descer. Ouça e cante “ô”. Saiu sem apertar a garganta?' : fase === 'sobe' ? 'Agora vamos subir. Saiu sem gritar nem forçar?' : `Sua voz vai de ${nomeNota(v.min)} a ${nomeNota(v.max)} com conforto. As músicas já foram ajustadas para você.`}</p>
      ${fase === 'tipo' ? html`<div class="botoes lado"><button data-t="tipo" data-v="grave">Grave<small>a maioria dos homens</small></button><button data-t="tipo" data-v="aguda">Aguda<small>a maioria das mulheres</small></button></div>`
        : pronta ? html`<button data-t="refazer">Medir de novo</button>`
        : html`<p class="notona">${nomeNota(atual)}</p><button data-t="ouvir">Ouvir a nota</button><div class="botoes lado"><button data-t="nao">Ficou difícil</button><button class="principal" data-t="sim">Saiu bem</button></div>`}</div>`, {
      async tipo(b) { await acordar(); achado = { tipo: b.dataset.v, ini: b.dataset.v === 'grave' ? 50 : 62 }; atual = achado.ini; fase = 'desce'; desenha(); cantar(atual, undefined, 1.6); },
      async ouvir() { await acordar(); cantar(atual, undefined, 1.6); },
      async sim() { const passo = fase === 'desce' ? -2 : 2, limite = Math.abs(atual - achado.ini) >= 20; if (limite) return vira(true); atual += passo; desenha(); await acordar(); cantar(atual, undefined, 1.6); },
      nao: () => vira(false), refazer() { fase = 'tipo'; desenha(); },
    }, app);
  };
  async function vira(saiu) {
    const boa = saiu ? atual : atual + (fase === 'desce' ? 2 : -2);
    if (fase === 'desce') { achado.min = Math.min(boa, achado.ini); fase = 'sobe'; atual = achado.ini + 2; desenha(); await acordar(); cantar(atual, undefined, 1.6); return; }
    achado.max = Math.max(boa, achado.min + 7);
    app.dados.voz = { tipo: achado.tipo, min: achado.min, max: achado.max, medida: true }; fase = 'fim'; await app.salvar(); desenha();
  }
  if (app.dados.voz.medida) fase = 'fim';
  desenha();
}
