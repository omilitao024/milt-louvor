import { ACORDES, mapaDeNotas } from '../acordes.js';
import { reconhecer } from '../dsp.js';
import { diagrama } from '../desenhos.js';
import { abrir } from '../ouvido.js';
import { acordar, agora, clique } from '../som.js';
import { $, falar, html, peca, repetir } from './base.js';

/** Trocas em um minuto entre dois acordes. Com microfone, o app conta sozinho. */
export default function troca(el, { de, para, meta = 20 }, app) {
  const chave = `troca-${de}-${para}`, mapa = mapaDeNotas([de, para]); let ouvido = null, parar = null, conta = 0;
  const recorde = () => app.dados.recordes[chave] ? `Seu recorde: ${app.dados.recordes[chave]} trocas.` : `Meta para seguir: ${meta} trocas.`;
  peca(el, html`<div class="troca"><div class="par">${[de, para].map(n => html`<figure data-n="${n}">${diagrama(n, { canhoto: app.dados.canhoto })}<figcaption>${ACORDES[n].nome}</figcaption></figure>`)}</div>
    <p class="placar"><b>60</b> segundos <b>0</b> trocas</p><p class="ordem" aria-live="polite">${recorde()}</p>
    <button class="principal" data-t="mic">Começar, o app conta</button><button data-t="sem">Começar, eu conto</button>
    <div class="mais" hidden><span>Quantas trocas você fez?</span><button data-t="menos" aria-label="Menos uma">−</button><b class="total">15</b><button data-t="maisum" aria-label="Mais uma">+</button><button data-t="guardar">Guardar</button></div></div>`, {
    async mic() { if (parar) return acabar(); ouvido = await abrir(); if (!el.isConnected) return desligar(); comecar(); },
    async sem() { if (parar) return; await acordar(); comecar(); },
    menos() { mudar(-1); }, maisum() { mudar(1); },
    async guardar() { conta = +$(el, '.total').textContent; $(el, '.mais').hidden = true; await fechar(); },
  }, app);
  const mudar = d => { const t = $(el, '.total'); t.textContent = Math.max(0, +t.textContent + d); };
  function comecar() {
    conta = 0; $(el, '.mais').hidden = true;
    const [seg, tot] = el.querySelectorAll('.placar b'), fim = Date.now() + 63000; let ultimo = null, visto = null, vezes = 0;
    [0, 1, 2].forEach(i => clique(agora() + i)); clique(agora() + 3, true);
    $(el, '[data-t=mic]').textContent = 'Parar'; $(el, '[data-t=sem]').hidden = true; falar($(el, '.ordem'), 'Três, dois, um…');
    parar = repetir(() => {
      const falta = Math.ceil((fim - Date.now()) / 1000); if (falta > 60) return;
      falar(seg, String(Math.max(0, falta)));
      falar($(el, '.ordem'), ouvido ? 'Monte, toque uma vez, troque. Sem pressa.' : 'Conte em voz alta cada troca.');
      if (ouvido) {
        const s = ouvido.volume() > .008 && ouvido.semitons(), r = s ? reconhecer(s, mapa) : null;
        const n = r?.nome && r.lista[0].nota > .55 && r.lista[0].nota - r.lista[1].nota > .08 ? r.nome : null;
        if (n && n === visto) vezes++; else { visto = n; vezes = 0; }
        if (n && vezes === 2 && n !== ultimo) {
          if (ultimo) { conta++; falar(tot, String(conta)); } ultimo = n;
          el.querySelectorAll('figure').forEach(f => f.classList.toggle('vez', f.dataset.n === n));
        }
      }
      if (falta <= 0) acabar();
    }, 70);
  }
  async function acabar() {
    const contou = !!ouvido; desligar(); clique(agora(), true);
    if (contou) return fechar();
    $(el, '.mais').hidden = false; falar($(el, '.ordem'), 'Acabou o minuto.');
  }
  async function fechar() {
    const antes = app.dados.recordes[chave] ?? 0;
    app.registrar('troca', conta);
    if (conta > antes) { app.dados.recordes[chave] = conta; await app.salvar(); }
    falar($(el, '.ordem'), `${conta} trocas. ${conta > antes && antes ? `Novo recorde, antes era ${antes}.` : conta >= meta ? 'Meta alcançada. Já dá para seguir.' : 'Repita amanhã: a mão aprende dormindo.'}`);
  }
  function desligar() { parar?.(); ouvido?.fechar(); parar = ouvido = null; if (el.isConnected) { $(el, '[data-t=mic]').textContent = 'Começar, o app conta'; $(el, '[data-t=sem]').hidden = false; } }
  return desligar;
}
