// Aprender: três caminhos, divididos em módulos.
import { proxima, TRILHAS } from '../aulas.js';
import { html } from '../html.js';
import { andamento, andamentoModulo, falta } from '../progresso.js';
import { cabeca, icone, medidaBraco, medidaOnda, NOME_VIA, PALHETA, para } from './comum.js';

const linhaAula = (d, a, vez) => { const e = d.feitas[a.id] ? 'feita' : d.revisar[a.id] ? 'repetir' : a.id === vez?.id ? 'vez' : 'depois';
  return html`<li class="${e}"><button ${para('aula', { id: a.id })}><i class="estado">${e === 'feita' ? icone('certo') : a.via ? icone(a.via) : e === 'vez' ? icone('toca') : ''}</i><span><strong>${a.nome}</strong><small>${e === 'feita' ? 'Concluída' : e === 'repetir' ? 'Marcada para repetir' : `${a.via ? `${NOME_VIA[a.via]}, ` : ''}${a.min} min`}</small></span>${icone('segue')}</button></li>`; };
export default {
  desenhar({ dados: d, estado }) {
    const t = TRILHAS[estado.t] ? estado.t : 'violao', tr = TRILHAS[t], a = andamento(d, t), vez = proxima(t, d.feitas), atual = tr.modulos.findIndex(m => m.aulas.some(x => !d.feitas[x.id]));
    return html`${cabeca('Aprender')}<div class="escolha larga" role="group" aria-label="Caminho">${Object.entries(TRILHAS).map(([k, x]) => html`<button data-acao="caminho" data-t="${k}" aria-pressed="${k === t}">${x.nome}</button>`)}</div>
      <section class="resumo-trilha"><p><b>${tr.chamada}</b><span>${a.feitas} de ${a.total} aulas</span></p>${t === 'canto' ? medidaOnda(a.parte, `${a.feitas} de ${a.total} aulas`) : medidaBraco(tr.modulos.map(m => andamentoModulo(d, m).parte), `${a.feitas} de ${a.total} aulas`)}
        ${t === 'juntos' ? html`<blockquote><p>E pôs em minha boca uma canção nova, um louvor para nosso Deus.</p><cite>Salmo 40:3</cite></blockquote>` : ''}</section>
      <ol class="modulos ${t}">${tr.modulos.map((m, k) => { const x = andamentoModulo(d, m), pronto = x.parte === 1, ff = falta(d, m), aberto = estado.m !== undefined ? estado.m === k : k === (atual < 0 ? 0 : atual);
        return html`<li class="${pronto ? 'pronto' : k === atual ? 'atual' : ''}"><details ${aberto ? html`open` : ''} name="modulo"><summary><svg class="marca-modulo" viewBox="0 0 120 120" aria-hidden="true"><path d="${PALHETA}"/>${pronto ? html`<path class="v" d="M36 52l17 18 32-34"/>` : html`<text x="60" y="66">${k + 1}</text>`}</svg><span><strong>${m.nome}</strong><small>${pronto ? 'Módulo concluído' : `${x.feitas} de ${x.total} ${x.total === 1 ? 'aula' : 'aulas'}`}</small></span>${icone('baixo')}</summary>
          <div>${m.sobre ? html`<p class="sobre">${m.sobre}</p>` : ''}${ff.length ? html`<div class="antes"><p>Fica mais fácil depois de:</p><div class="fichas">${ff.map(f => html`<button class="ficha" ${para('aula', { id: f.id })}>${f.nome}</button>`)}</div></div>` : ''}<ol class="aulas">${m.aulas.map(x => linhaAula(d, x, vez))}</ol></div></details></li>`; })}</ol>`;
  },
  acoes: { caminho: ({ t }, app) => app.ir('aprender', { t }, { troca: true }) },
};
