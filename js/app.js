// Liga tudo: guarda o progresso na memória, desenha a tela atual e encaminha os toques.
// Cada tela exporta { desenhar(app) -> html, acoes?, cheia?, ligar?(raiz, app) -> desligar }.
import * as guarda from './guarda.js';
import { html } from './html.js';
import { acharAula } from './aulas.js';
import { diagrama } from './desenhos.js';
import acorde from './pecas/acorde.js';
import afinador from './pecas/afinador.js';
import frase from './pecas/frase.js';
import nota, { extensao } from './pecas/nota.js';
import { aquecer, cordas, metronomo, respirar } from './pecas/simples.js';
import { acheCorda, lista, ouvidoTreino, pulso, quiz, sustentar } from './pecas/treinos.js';
import troca from './pecas/troca.js';
import { ligarPratica, treinando } from './pratica.js';
import { novasConquistas } from './progresso.js';
import { lugar } from './ouvido.js';
import { calar } from './som.js';
import ajustes from './telas/ajustes.js';
import aprender from './telas/aprender.js';
import aula from './telas/aula.js';
import { icone } from './telas/comum.js';
import entrada from './telas/entrada.js';
import inicio from './telas/inicio.js';
import { musica, musicas } from './telas/musicas.js';
import { areaDe, ferramenta, praticar } from './telas/praticar.js';
import progresso from './telas/progresso.js';
import palco from './telas/palco.js';

const PECAS = { acorde, afinador, frase, nota, extensao, aquecer, cordas, metronomo, respirar, troca, acheCorda, lista, ouvido: ouvidoTreino, pulso, quiz, sustentar,
  diagrama: (el, { nome }, app) => { el.innerHTML = html`<div class="so-desenho">${diagrama(nome, { canhoto: app.dados.canhoto })}</div>`; } };
const TELAS = { entrada, inicio, aprender, aula, musicas, musica, praticar, ferramenta, progresso, ajustes, palco: { cheia: true, desenhar: () => html`<div data-palco></div>`, ligar: (r, app) => palco(r.querySelector('[data-palco]'), app.estado, app) } };
const raiz = document.getElementById('app'), folha = document.getElementById('folha'), aviso = document.getElementById('aviso');
let limpar = [], limparFolha = [];
const posicoes = {}; // onde cada tela do histórico estava rolada
/** De que lado conta o tempo desta tela. O palco avisa sozinho quando muda de modo. */
const area = () => app.tela === 'aula' ? (a => a.via ?? a.trilha)(acharAula(app.estado.id)) : app.tela === 'ferramenta' ? areaDe(app.estado.f) : app.tela === 'palco' ? app.estado.modo ?? 'violao' : null;
const reclamar = e => app.avisar(e.message, true);

export const app = {
  dados: guarda.novos(), tela: 'entrada', estado: {}, pronto: false, profundidade: 0,
  salvar: () => guarda.salvar(app.dados),
  ir(tela, estado = {}, { troca = false, fica = false } = {}) {
    const y = scrollY; if (!troca) posicoes[app.profundidade] = y;
    Object.assign(app, { tela, estado });
    if (!troca) app.profundidade++;
    try { history[troca ? 'replaceState' : 'pushState']({ tela, estado, p: app.profundidade }, ''); } catch { /* sem histórico */ }
    app.desenhar(); scrollTo(0, fica ? y : 0); if (!fica) { raiz.classList.remove('entra'); void raiz.offsetWidth; raiz.classList.add('entra'); focarTitulo(); }
  },
  redesenhar() { const y = scrollY; app.desenhar(); scrollTo(0, y); },
  voltar() { if (app.profundidade > 0) { try { history.back(); return; } catch { /* segue */ } } app.ir('inicio', {}, { troca: true }); },
  desenhar() {
    limpar.forEach(f => f?.()); limpar = []; calar(); treinando(area());
    document.documentElement.dataset.tema = app.dados.tema;
    const t = TELAS[app.tela], conteudo = t.desenhar(app);
    document.body.dataset.tela = app.tela; document.body.classList.toggle('com-menu', !t.cheia);
    raiz.innerHTML = t.cheia ? conteudo : html`<main>${conteudo}</main>${menu()}`;
    limpar = ligarPecas(raiz); if (t.ligar) limpar.push(t.ligar(raiz, app));
  },
  avisar(texto, erro = false) {
    aviso.textContent = texto; aviso.className = erro ? 'visivel erro' : 'visivel';
    clearTimeout(app.relogioAviso); app.relogioAviso = setTimeout(() => { aviso.className = ''; }, erro ? 7000 : 2600);
    (folha.open ? folha : document.body).append(aviso);
  },
  /** Painel que sobe de baixo. aoAbrir recebe o painel já desenhado. */
  abrirFolha(titulo, conteudo, aoAbrir) {
    limparFolha.forEach(f => f?.()); limparFolha = []; folha.onchange = null; document.body.append(aviso);
    folha.innerHTML = html`<header><h2>${titulo}</h2><button class="fechar" data-acao="fecharFolha" aria-label="Fechar">×</button></header>${conteudo}`;
    if (!folha.open) folha.showModal();
    limparFolha = ligarPecas(folha); aoAbrir?.(folha);
  },
  fecharFolha() { if (folha.open) folha.close(); },
  /** Conta o dia de hoje como dia de treino. */
  praticou() { const h = guarda.hoje(); if (!app.dados.dias[h]) { app.dados.dias[h] = 1; app.salvar().catch(e => app.avisar(e.message, true)); } },
  marcar(chave) { app.praticou(); app.dados.recordes[chave] ||= true; app.dados.ultimos[chave] = guarda.hoje(); app.celebrar(); app.salvar().catch(reclamar); },
  /** Guarda a melhor marca, em por cento. */
  nota(chave, pct) { app.praticou(); if (pct > (app.dados.notas[chave] ?? -1)) app.dados.notas[chave] = pct; app.celebrar(); app.salvar().catch(reclamar); },
  /** Uma medida por dia e por tipo ('canto', 'violao', 'troca'): fica a melhor do dia. */
  registrar(t, v) { const h = app.dados.historico, d = guarda.hoje(), i = h.findIndex(x => x.t === t && x.d === d); if (i >= 0) h[i].v = Math.max(h[i].v, v); else h.push({ d, t, v }); if (h.length > 240) h.shift(); app.salvar().catch(reclamar); },
  /** Mostra as conquistas que acabaram de acontecer. */
  celebrar() { const n = novasConquistas(app.dados); if (n.length) { app.avisar(`Conquista: ${n.map(c => c.nome).join(', ')}`); aviso.classList.add('conquista'); } },
  async iniciar() {
    raiz.innerHTML = '<div class="espera" role="status"><img src="marca/logo/vertical-creme.svg" alt="Milt Louvor"><svg viewBox="0 0 120 24" aria-label="Abrindo"><path d="M4 12q14 -20 28 0t28 0 28 0 28 0"/></svg></div>';
    try { app.dados = await guarda.abrir(); app.pronto = true; const l = lugar.ler(), volta = l && app.dados.comecou && TELAS[l.tela];
      app.ir(volta ? l.tela : app.dados.comecou ? 'inicio' : 'entrada', volta ? l.estado : {}, { troca: true });
      if (volta) app.avisar('Se você liberou o microfone, toque de novo para começar.'); }
    catch { app.ir('entrada', { falhou: true }, { troca: true }); }
  },
};
lugar.atual = () => ({ tela: app.tela, estado: app.estado });
const ligarPecas = onde => [...onde.querySelectorAll('[data-peca]')].map(el => PECAS[el.dataset.peca](el, JSON.parse(el.dataset.props || '{}'), app));
const focarTitulo = () => { const h = raiz.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const MENU = [['inicio', 'Início', ['inicio']], ['aprender', 'Aprender', ['aprender']], ['musicas', 'Músicas', ['musicas', 'musica']], ['praticar', 'Praticar', ['praticar', 'ferramenta']], ['progresso', 'Meu progresso', ['progresso', 'ajustes']]];
const menu = () => html`<nav aria-label="Áreas do app"><img class="logo" src="marca/logo/horizontal-verde.svg" alt="Milt Louvor">${MENU.map(([tela, nome, daqui]) => html`<button data-acao="ir" data-tela="${tela}" ${daqui.includes(app.tela) ? html`aria-current="page"` : ''}><i>${icone(tela)}</i><span>${nome}</span></button>`)}</nav>`;

const gerais = {
  ir: d => { app.fecharFolha(); app.ir(d.tela, JSON.parse(d.estado || '{}')); },
  voltar: () => app.voltar(), fecharFolha: () => app.fecharFolha(),
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-acao]'); if (!b) return;
  try { await (gerais[b.dataset.acao] ?? TELAS[app.tela].acoes?.[b.dataset.acao])?.(b.dataset, app, b); } catch (erro) { app.avisar(erro.message, true); }
});
folha.addEventListener('close', () => { limparFolha.forEach(f => f?.()); limparFolha = []; folha.innerHTML = ''; document.body.append(aviso); calar(); });
folha.addEventListener('click', e => { if (e.target === folha) folha.close(); });
addEventListener('popstate', e => { if (!e.state?.tela) return; app.fecharFolha(); app.profundidade = e.state.p ?? 0; Object.assign(app, { tela: TELAS[e.state.tela] ? e.state.tela : 'inicio', estado: e.state.estado ?? {} }); app.desenhar(); scrollTo(0, posicoes[app.profundidade] ?? 0); });
// Trocar de app no celular solta o microfone e para o som.
document.addEventListener('visibilitychange', () => { if (document.hidden && app.pronto) { document.querySelectorAll('.palco.tocando [data-t=tocar]').forEach(b => b.click()); calar(); } });
if (!guarda.noClaude && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
ligarPratica(app); app.iniciar();
