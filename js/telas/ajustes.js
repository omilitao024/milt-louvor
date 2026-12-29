import * as guarda from '../guarda.js';
import { nomeNota } from '../dsp.js';
import { html } from '../html.js';
import { MUSICAS } from '../musicas.js';
import { cabecaVolta, peca } from './comum.js';
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const escolha = (c, atual, itens) => html`<div class="escolha">${itens.map(([v, n]) => html`<button data-acao="muda" data-c="${c}" data-v="${JSON.stringify(v)}" aria-pressed="${atual === v}">${n}</button>`)}</div>`;
export default {
  ligar(raiz, app) { const n = raiz.querySelector('#nome'); n.onchange = () => { app.dados.nome = n.value.trim().slice(0, 24); app.salvar().then(() => app.avisar('Nome guardado.'), e => app.avisar(e.message, true)); }; },
  desenhar: ({ dados: d, estado }) => html`${cabecaVolta('Ajustes')}${guarda.noClaude ? html`<claude-share></claude-share>` : ''}<div class="colunas"><div>
    <section><h2>Você</h2><label>Seu nome<input id="nome" type="text" maxlength="24" autocomplete="given-name" value="${d.nome}"></label><h3>Meta por dia</h3>${escolha('meta', d.meta, [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min']])}</section>
    <section><h2>Aparência</h2>${escolha('tema', d.tema, [['auto', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']])}</section>
    <section><h2>Violão</h2>${escolha('canhoto', d.canhoto, [[false, 'Destro'], [true, 'Canhoto']])}${escolha('capo', d.capo, [[true, 'Tenho capotraste'], [false, 'Não tenho']])}<p class="nota">O capotraste é a presilha que prende todas as cordas numa casa e sobe o tom sem mudar os acordes.</p></section>
    </div><div><section><h2>Sua voz</h2><p>De ${nomeNota(d.voz.min)} a ${nomeNota(d.voz.max)}${d.voz.medida ? '' : ', estimado pelo tipo de voz'}.</p>${peca('extensao')}</section>
    ${guarda.noClaude || instalado() ? '' : html`<section><h2>Colocar na tela inicial</h2><ul class="pontos"><li>iPhone, no Safari: Compartilhar, depois Adicionar à Tela de Início.</li><li>Android, no Chrome: menu ⋮, depois Instalar app.</li></ul></section>`}
    <section><h2>Microfone</h2><p>O som é analisado dentro do seu aparelho. Ele não é enviado para lugar nenhum, e some quando você sai da tela.</p></section>
    <section><h2>Créditos</h2><p class="nota">Salmo 40:3 da Bíblia Livre, © 2018 Diego Santos, Mario Sérgio e Marco Teles, CC BY 3.0 BR. Fontes Gabarito e Figtree, licença OFL. ${MUSICAS.map(m => html`<br>${m.titulo}. ${m.credito}`)}</p></section>
    <section>${estado.apagar ? html`<p>Isso apaga aulas concluídas, tempo de treino, notas e recordes. Não dá para desfazer.</p><div class="botoes lado"><button data-acao="naoApaga">Cancelar</button><button class="perigo" data-acao="apaga">Apagar tudo</button></div>` : html`<button class="perigo" data-acao="pede">Apagar meu progresso</button>`}</section></div></div>`,
  acoes: {
    async muda({ c, v }, app) { app.dados[c] = JSON.parse(v); await app.salvar(); app.redesenhar(); },
    pede: (_, app) => { app.estado = { apagar: true }; app.redesenhar(); }, naoApaga: (_, app) => { app.estado = {}; app.redesenhar(); },
    async apaga(_, app) { app.dados = guarda.novos(); await app.salvar(); app.profundidade = 0; app.ir('entrada', {}, { troca: true }); },
  },
};
