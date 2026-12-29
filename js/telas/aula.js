// Aula: objetivo, passos, confirmação honesta e o que vem depois.
import { acharAula, tipoDoPasso, TRILHAS } from '../aulas.js';
import { ilustrar } from '../desenhos.js';
import * as guarda from '../guarda.js';
import { html } from '../html.js';
import { andamentoModulo, medir, plano } from '../progresso.js';
import { bloco, icone, NOME_VIA, PALHETA, para, peca } from './comum.js';

const confirmar = (a, d) => { const m = medir(d, a.confirma.mede);
  return html`<h1>Como ficou?</h1>${m?.feito ? html`<div class="medido ok">${icone('certo')}<p><b>Conferido pelo app</b>${m.texto}</p></div>` : m?.parcial ? html`<div class="medido"><p><b>O que o app mediu</b>${m.parcial}</p></div>` : m ? html`<p class="nota">O app ainda não mediu esta parte. Tudo bem: responda pelo que você ouviu e sentiu.</p>` : ''}
    <p class="pergunta">${a.confirma.pergunta}</p><div class="botoes"><button class="principal grande" data-acao="consegui">Consegui</button><button data-acao="ainda">Ainda não, quero repetir</button></div>
    <p class="nota">Seja sincero com você. Repetir uma aula é parte do caminho, e não um passo atrás.</p>`; };
export default {
  cheia: true,
  desenhar({ estado, dados: d }) {
    const a = acharAula(estado.id), k = estado.passo ?? 0, n = a.passos.length, via = a.via ?? a.trilha;
    if (k > n) {
      const mod = TRILHAS[a.trilha].modulos[a.modulo], am = andamentoModulo(d, mod), prox = TRILHAS[a.trilha].aulas[a.i + 1], outra = prox ?? plano(d)[0];
      return html`<div class="fim"><svg class="selo" viewBox="0 0 120 120" aria-hidden="true"><path d="${PALHETA}"/><path class="onda" pathLength="1" d="M27 60.500C32 60.500 33 32.500 42 32.500S51 68.500 60 68.500 69 32.500 78 32.500 88 60.500 93 60.500"/><circle cx="60" cy="88.500" r="6"/></svg>
        <h1>${am.parte === 1 ? `Módulo “${mod.nome}” concluído` : 'Aula concluída'}</h1><p>${a.nome}. ${am.parte === 1 ? 'Você fechou esta parte do caminho.' : `${am.feitas} de ${am.total} neste módulo.`}</p>
        ${outra ? html`<div class="a-seguir"><small>A seguir em ${TRILHAS[outra.trilha ?? a.trilha].nome}</small><strong>${outra.nome}</strong><p>${outra.objetivo}</p></div><button class="principal grande" data-acao="outra" data-id="${outra.id}">Fazer a próxima</button>` : ''}<button data-acao="inicio">Voltar ao início</button></div>`;
    }
    const p = a.passos[k], fim = k === n;
    return html`<div class="aula" data-via="${via}"><header><button class="fechar" data-acao="sair" aria-label="Sair da aula">×</button><div class="passos" role="img" aria-label="${fim ? 'Confirmação' : `Passo ${k + 1} de ${n}`}">${[...a.passos, 0].map((_, i) => html`<i class="${i < k ? 'feito' : i === k ? 'vez' : ''}"></i>`)}</div></header>
      <main><p class="onde">${fim ? 'Confirmação' : tipoDoPasso(p)}<span>${NOME_VIA[via]}: ${a.nome}</span></p>
        ${fim ? confirmar(a, d) : html`${k ? '' : html`<p class="alvo-aula"><b>Objetivo</b>${a.objetivo}</p>`}<h1>${p.t}</h1>${ilustrar(p, d)}${(p.c ?? []).map(bloco)}${p.peca === 'palco' ? html`<button class="principal grande" ${para('palco', p.props)}>${icone('toca')}${p.botao}</button>` : p.peca ? peca(p.peca, p.props) : ''}`}</main>
      <footer>${k ? html`<button data-acao="anterior">Voltar</button>` : ''}${fim ? '' : html`<button class="segue" data-acao="seguinte">Continuar</button>`}</footer></div>`;
  },
  acoes: {
    sair: (_, app) => app.voltar(), anterior: (_, app) => app.ir('aula', { id: app.estado.id, passo: app.estado.passo - 1 }, { troca: true }),
    seguinte: (_, app) => app.ir('aula', { id: app.estado.id, passo: (app.estado.passo ?? 0) + 1 }, { troca: true }),
    async consegui(_, app) { const { id, passo } = app.estado, d = app.dados; d.feitas[id] ??= guarda.hoje(); d.ultimos[`aula-${id}`] = guarda.hoje(); delete d.revisar[id]; app.praticou(); app.ir('aula', { id, passo: passo + 1 }, { troca: true }); app.celebrar(); await app.salvar(); },
    async ainda(_, app) { const { id } = app.estado; app.dados.revisar[id] = guarda.hoje(); app.praticou(); app.ir('aula', { id, passo: 0 }, { troca: true }); app.avisar('Marquei esta aula para repetir. Pode ser agora ou amanhã.'); await app.salvar(); },
    outra: ({ id }, app) => app.ir('aula', { id }, { troca: true }), inicio: (_, app) => app.ir('inicio', {}, { troca: true }),
  },
};
