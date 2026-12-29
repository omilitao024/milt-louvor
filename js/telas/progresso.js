// Meu progresso: só números que vieram de treino de verdade.
import { ACORDES } from '../acordes.js';
import { acharAula } from '../aulas.js';
import { nomeNota } from '../dsp.js';
import { html } from '../html.js';
import { andamento, CONQUISTAS, dia, duracao, estadoAcorde, mediaCanto, melhorTroca, metas, musicasAprendidas, segundos, segundosTotal, sequencia } from '../progresso.js';
import { barra, cabeca, dataCurta, icone, PALHETA, para, plural } from './comum.js';

/** Linha do tempo de uma medida. pontos: [{ d, v }]. Cada ponto mostra o valor ao tocar ou focar. */
function linhaDoTempo(pontos, unidade, max, titulo) {
  const p = pontos.slice(-12); if (p.length < 2) return '';
  const L = 320, A = 120, topo = Math.max(max, ...p.map(x => x.v)), x = i => 12 + i * (L - 24) / (p.length - 1), y = v => A - 14 - v / topo * (A - 34);
  return html`<figure class="grafico"><figcaption>${titulo}<b>${p.at(-1).v}${unidade}</b></figcaption><div class="area"><svg viewBox="0 0 ${L} ${A}" aria-hidden="true"><path class="base" d="M12 ${A - 14}H${L - 12}"/><path class="serie" d="M${p.map((q, i) => `${x(i).toFixed(1)} ${y(q.v).toFixed(1)}`).join('L')}"/></svg>
    ${p.map((q, i) => html`<button class="ponto ${i === p.length - 1 ? 'ultimo' : ''}" style="left:${(x(i) / L * 100).toFixed(2)}%;top:${(y(q.v) / A * 100).toFixed(2)}%" aria-label="${dataCurta(q.d)}: ${q.v}${unidade}"><i></i><span>${q.v}${unidade}<small>${dataCurta(q.d)}</small></span></button>`)}</div>
    <p class="datas"><span>${dataCurta(p[0].d)}</span><span>${dataCurta(p.at(-1).d)}</span></p></figure>`;
}
function calendario(d, desloca) {
  const hoje = new Date(), base = new Date(hoje.getFullYear(), hoje.getMonth() + desloca, 1), total = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate(), chave = n => dia(new Date(base.getFullYear(), base.getMonth(), n)), agora = dia();
  const treinos = Array.from({ length: total }, (_, i) => i + 1).filter(n => d.dias[chave(n)]).length, nome = base.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return html`<section class="calendario"><div class="titulo-linha"><h2>${nome[0].toUpperCase() + nome.slice(1)}</h2><div class="setinhas"><button class="redondo" data-acao="mes" data-v="${desloca - 1}" aria-label="Mês anterior">${icone('volta')}</button><button class="redondo" data-acao="mes" data-v="${desloca + 1}" aria-label="Próximo mês" ${desloca >= 0 ? html`disabled` : ''}>${icone('segue')}</button></div></div>
    <div class="grade-mes" role="img" aria-label="${plural(treinos, 'dia de treino', 'dias de treino')} em ${nome}">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(s => html`<small>${s}</small>`)}${Array.from({ length: base.getDay() }, () => html`<span></span>`)}
      ${Array.from({ length: total }, (_, i) => { const k = chave(i + 1), s = segundos(d, k); return html`<span class="${d.dias[k] ? 'treinou' : ''} ${k === agora ? 'hoje' : ''} ${s >= d.meta * 60 ? 'cheio' : ''}">${i + 1}</span>`; })}</div>
    <p class="nota">${treinos ? `${plural(treinos, 'dia de treino', 'dias de treino')}. A cor cheia marca os dias em que a meta foi cumprida.` : 'Nenhum treino neste mês ainda.'}</p></section>`;
}
export default {
  desenhar({ dados: d, estado }) {
    const seq = sequencia(d.dias), av = andamento(d, 'violao'), ac = andamento(d, 'canto'), media = mediaCanto(d), troca = melhorTroca(d), ap = musicasAprendidas(d), ms = metas(d), hist = t => d.historico.filter(h => h.t === t), aulas = Object.keys(d.feitas).filter(acharAula).length, tem = d.voz.medida;
    return html`${cabeca(d.nome ? `O caminho de ${d.nome}` : 'Meu progresso', d.comecou ? `Desde ${dataCurta(d.comecou)}` : '', html`<button class="redondo" ${para('ajustes')} aria-label="Ajustes">${icone('ajustes')}</button>`)}
      <section class="numeros"><div class="principal-numero"><b>${duracao(segundosTotal(d))}</b><span>de treino ao todo</span></div><div><b>${aulas}</b><span>${aulas === 1 ? 'aula concluída' : 'aulas concluídas'}</span></div><div><b>${seq.atual}</b><span>${seq.atual === 1 ? 'dia seguido' : 'dias seguidos'}</span></div><div><b>${seq.maior}</b><span>maior sequência</span></div></section>
      <div class="colunas"><div>${calendario(d, estado.mes ?? 0)}
      <section><h2>Próximas metas</h2><ul class="metas">${ms.map(m => { const dentro = html`<span><strong>${m.nome}</strong><small>${m.texto}</small></span>${barra(m.tem, m.de)}`; return html`<li>${m.ir ? html`<button ${para(...m.ir)}>${dentro}</button>` : html`<div>${dentro}</div>`}</li>`; })}</ul></section>
      </div><div>
      <section class="evolucao"><h2>Violão</h2><p class="nota">${av.feitas} de ${av.total} aulas</p><div class="chips-acorde">${['Em', 'G', 'D', 'C'].map(n => { const e = estadoAcorde(d, n); return html`<button class="${e}" ${para('ferramenta', { f: 'acordes', n })}><b>${n}</b><small>${{ firme: 'conferido', visto: 'aprendido', novo: 'por vir' }[e]}</small></button>`; })}</div>
        ${linhaDoTempo(hist('troca'), '', 20, 'Trocas de acorde em um minuto') || html`<p class="nota">${troca ? `Sua melhor marca: ${troca.n} trocas em um minuto, entre ${ACORDES[troca.de].nome} e ${ACORDES[troca.para].nome}.` : 'Faça o treino de trocas em dois dias diferentes e a sua curva aparece aqui.'}</p>`}</section>
      <section class="evolucao canto"><h2>Canto</h2><p class="nota">${ac.feitas} de ${ac.total} aulas${media !== null ? `. Média das suas melhores marcas: ${media}% de afinação` : ''}</p>
        <div class="regua-voz" role="img" aria-label="${tem ? `Sua voz vai de ${nomeNota(d.voz.min)} a ${nomeNota(d.voz.max)}` : 'Faixa estimada, ainda não medida'}"><i style="left:${(d.voz.min - 36) / 48 * 100}%;width:${(d.voz.max - d.voz.min) / 48 * 100}%" class="${tem ? '' : 'estimada'}"></i></div><p class="datas"><span>grave</span><span>${tem ? `De ${nomeNota(d.voz.min)} a ${nomeNota(d.voz.max)}` : 'Faixa estimada'}</span><span>agudo</span></p>
        ${linhaDoTempo(hist('canto'), '%', 100, 'Notas afinadas por dia de treino') || html`<p class="nota">Cante com correção em dois dias diferentes e a sua curva aparece aqui.</p>`}${tem ? '' : html`<button ${para('ferramenta', { f: 'extensao' })}>Medir minha voz</button>`}</section>
      <section><h2>Músicas aprendidas</h2>${ap.length ? html`<ul class="lista">${ap.map(m => html`<li><button ${para('musica', { id: m.id })}><strong>${m.titulo}</strong>${icone('segue')}</button></li>`)}</ul>` : html`<p class="nota">Quando o app medir 70% de acerto em uma música, ela entra nesta lista.</p>`}</section></div></div>
      <section><div class="titulo-linha"><h2>Conquistas</h2><span>${Object.keys(d.conquistas).length} de ${CONQUISTAS.length}</span></div><ul class="conquistas">${CONQUISTAS.map(c => { const q = d.conquistas[c.id]; return html`<li class="${q ? 'tem' : ''}"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="${PALHETA}"/>${q ? html`<path class="v" d="M36 52l17 18 32-34"/>` : ''}</svg><strong>${c.nome}</strong><small>${q ? dataCurta(q) : c.como}</small></li>`; })}</ul></section>`;
  },
  acoes: { mes: ({ v }, app) => app.ir('progresso', { mes: Math.min(0, +v) }, { troca: true, fica: true }) },
};
