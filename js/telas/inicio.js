// Início: uma ação óbvia em cima, o resto do dia logo abaixo.
import { todasAulas, TRILHAS } from '../aulas.js';
import { html } from '../html.js';
import { abrir, NIVEIS, segundosDe } from '../musicas.js';
import { andamento, andamentoModulo, dia, plano, recomendada, segundos, sequencia } from '../progresso.js';
import { barra, icone, medidaBraco, medidaOnda, NOME_VIA, palheta, para, plural } from './comum.js';

const hora = () => { const h = new Date().getHours(); return h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
function recado(d, minutos, seq) {
  if (!Object.keys(d.feitas).length) return 'Comece pequeno: uma aula curta já conta.';
  if (minutos >= d.meta) return 'Meta do dia cumprida. O que vier agora é presente.';
  if (seq.atual >= 2) return `${seq.atual} dias seguidos. Constância vale mais que talento.`;
  if (seq.atual === 0 && Object.keys(d.dias).length) return 'Que bom ver você de volta. Retome com calma.';
  return 'Pouco e todo dia: é assim que a mão aprende.';
}
export default {
  desenhar({ dados: d }) {
    const h = dia(), min = Math.floor(segundos(d, h) / 60), seq = sequencia(d.dias), fila = plano(d), agora = fila[0], sug = recomendada(d), nova = !Object.keys(d.feitas).length;
    const fez = todasAulas().filter(a => d.ultimos[`aula-${a.id}`] === h), afinou = d.ultimos.afinador === h;
    const itens = [{ feito: afinou, nome: 'Afinar o violão', sub: '2 min', ir: ['ferramenta', { f: 'afinador' }] }, ...fez.map(a => ({ feito: true, nome: a.nome, sub: NOME_VIA[a.via ?? a.trilha], ir: ['aula', { id: a.id }] })),
      ...fila.slice(1, 3).map(a => ({ feito: false, nome: a.nome, sub: `${NOME_VIA[a.via ?? a.trilha]}, ${a.min} min`, ir: ['aula', { id: a.id }] }))];
    const av = andamento(d, 'violao'), ac = andamento(d, 'canto'), m = sug.musica;
    return html`<section class="abertura"><div class="linha-topo"><img class="simbolo" src="marca/logo/simbolo-creme.svg" alt="Milt Louvor"><button class="retrato" ${para('progresso')} aria-label="Abrir meu progresso">${d.nome ? d.nome[0].toUpperCase() : icone('progresso')}</button></div>
        <div class="saudacao"><div><h1>${hora()}${d.nome ? `, ${d.nome}` : ''}</h1><p>${recado(d, min, seq)}</p><p class="meta-dia"><b>${min} de ${d.meta} min</b> hoje</p></div>${palheta(min / d.meta, `${min} de ${d.meta} minutos de treino hoje`)}</div>
        <svg class="borda" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 25V10C50 -4 90 0 140 11S240 24 300 13 370 2 400 8V25Z"/></svg></section>
      <div class="colunas"><div>
      ${agora ? html`<section class="continuar"><p>${nova ? 'Sua primeira aula' : d.revisar[agora.id] ? 'Para repetir' : 'Continue aprendendo'}</p><h2>${agora.nome}</h2><p class="objetivo">${agora.objetivo}</p>
          <p class="etiquetas"><span>${icone(agora.via ?? agora.trilha)}${NOME_VIA[agora.via ?? agora.trilha]}</span><span>${agora.min} min</span></p>${barra(agora.i, TRILHAS[agora.trilha].aulas.length)}
          <button class="principal grande" ${para('aula', { id: agora.id })}>${icone('toca')}${nova ? 'Começar' : 'Continuar'}</button></section>`
        : html`<section class="continuar"><h2>Você concluiu todas as aulas</h2><p class="objetivo">Agora é louvar. Escolha uma música e toque.</p><button class="principal grande" ${para('musicas')}>Ver músicas</button></section>`}
      <section><div class="titulo-linha"><h2>Também hoje</h2><span>${itens.filter(i => i.feito).length} de ${itens.length}</span></div>
        <ol class="linha-do-dia">${itens.map(i => html`<li class="${i.feito ? 'feito' : ''}"><button ${para(...i.ir)}><i>${i.feito ? icone('certo') : ''}</i><span><strong>${i.nome}</strong><small>${i.feito ? 'Feito hoje' : i.sub}</small></span>${icone('segue')}</button></li>`)}</ol></section>
      </div><div>
      <section><h2>Seu caminho</h2>
        <button class="caminho" ${para('aprender', { t: 'violao' })}><span><strong>Violão</strong><small>${plural(av.feitas, 'aula', 'aulas')} de ${av.total}</small></span>${medidaBraco(TRILHAS.violao.modulos.map(x => andamentoModulo(d, x).parte), `Violão: ${av.feitas} de ${av.total} aulas`)}</button>
        <button class="caminho" ${para('aprender', { t: 'canto' })}><span><strong>Canto</strong><small>${plural(ac.feitas, 'aula', 'aulas')} de ${ac.total}</small></span>${medidaOnda(ac.parte, `Canto: ${ac.feitas} de ${ac.total} aulas`)}</button></section>
      <section><h2>Uma música para você</h2><button class="sugestao" ${para('musica', { id: m.id })}><span><strong>${m.titulo}</strong><small>${NIVEIS[m.nivel]}, ${Math.ceil(segundosDe(abrir(m)) / 60)} min. ${sug.faltam.length ? `Falta aprender ${sug.faltam.join(' e ')}` : 'Você já conhece os acordes'}</small></span><span class="cifras">${m.acordes.map(a => html`<b class="${sug.faltam.includes(a) ? 'falta' : ''}">${a}</b>`)}</span></button></section>
      <section><h2>Atalhos</h2><div class="atalhos">${[['praticar', 'Afinador', 'afinador'], ['metronomo', 'Metrônomo', 'metronomo'], ['acordes', 'Acordes', 'acordes'], ['nota', 'Acertar a nota', 'nota']].map(([i, n, f]) => html`<button ${para('ferramenta', { f })}>${icone(i)}<span>${n}</span></button>`)}</div></section>
      </div></div>`;
  },
};
