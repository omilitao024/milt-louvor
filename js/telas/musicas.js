// Biblioteca de músicas, com filtros, e a página de cada uma.
import { ACORDES } from '../acordes.js';
import { nomeNota } from '../dsp.js';
import { diagrama } from '../desenhos.js';
import { html } from '../html.js';
import { abrir, escolherTom, musica as achar, MUSICAS, NIVEIS, segundosDe, texto } from '../musicas.js';
import { BATIDAS, setas } from '../pecas/simples.js';
import { acordesConhecidos, estadoAcorde, estadoMusica, LIMITE } from '../progresso.js';
import { cabeca, cabecaVolta, icone, nivel, para } from './comum.js';

export const relogio = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const filtrar = (lista, { nivel: n, sei }, conhecidos) => lista.filter(m => (!n || m.nivel === n) && (!sei || m.acordes.every(a => conhecidos.includes(a))));
const situacao = e => e.aprendida ? 'Aprendida' : e.juntos ? 'Já tocou e cantou' : e.violao || e.canto ? `Melhor resultado: ${Math.max(e.violao ?? 0, e.canto ?? 0)}%` : '';
export const musicas = {
  desenhar({ dados: d, estado }) {
    const sabe = acordesConhecidos(d), f = { nivel: estado.nivel ?? 0, sei: !!estado.sei }, lista = filtrar(MUSICAS, f, sabe);
    return html`${cabeca('Músicas', 'O tom já vem ajustado para a sua voz.')}
      <div class="fichas" role="group" aria-label="Filtros">${[[0, 'Todas'], ...Object.entries(NIVEIS)].map(([n, r]) => html`<button class="ficha" data-acao="filtra" data-nivel="${n}" aria-pressed="${f.nivel === +n}">${r}</button>`)}<button class="ficha" data-acao="filtra" data-sei="1" aria-pressed="${f.sei}">Com acordes que já sei</button></div>
      ${lista.length ? html`<ul class="biblioteca">${lista.map(m => { const e = estadoMusica(d, m.id), t = escolherTom(abrir(m), d.voz, d.capo), s = situacao(e);
        return html`<li><button ${para('musica', { id: m.id })}><span class="titulo"><strong>${m.titulo}</strong><small>${nivel(m.nivel)}${NIVEIS[m.nivel]}</small></span><span class="cifras">${m.acordes.map(a => html`<b class="${sabe.includes(a) ? '' : 'falta'}">${a}</b>`)}</span>
          <span class="dados"><span>${relogio(segundosDe(abrir(m)))}</span><span>Tom: ${nomeNota(t.tonica)} maior</span><span>${BATIDAS[m.ritmo].nome}</span>${s ? html`<b>${s}</b>` : ''}</span></button></li>`; })}</ul><p class="nota">Acorde com contorno pontilhado é um que ainda não apareceu nas suas aulas.</p>`
        : html`<div class="vazio"><h2>${f.sei && !sabe.length ? 'Você ainda não aprendeu acordes' : 'Nenhuma música com esse filtro'}</h2><p>${f.sei ? 'Com Mi menor e Sol maior a primeira música já aparece aqui.' : 'Tente outra dificuldade.'}</p><button data-acao="filtra" data-nivel="0" data-limpa="1">Limpar filtros</button>${f.sei ? html`<button class="principal" ${para('aula', { id: 'v4' })}>Aprender o Mi menor</button>` : ''}</div>`}
      <p class="nota">Só entram aqui letras que podemos mostrar inteiras: hinos em domínio público e uma canção feita para o app.</p>`;
  },
  acoes: { filtra: ({ nivel: n, sei, limpa }, app) => app.ir('musicas', limpa ? {} : { ...app.estado, ...(n !== undefined ? { nivel: +n } : {}), ...(sei ? { sei: !app.estado.sei } : {}) }, { troca: true, fica: true }) },
};
/** Letra com cifra em cima, em texto comum. */
const cifrada = m => m.linhas.map(l => { const abre = l.n === 0 || m.linhas[l.n - 1].parte !== l.parte; let palavra = []; const saida = [];
  l.notas.forEach((n, i) => { const ac = m.acordes.filter(a => a.b >= n.b - 1e-6 && a.b < n.b + n.dur - 1e-6).map(a => a.nome).join(' '); palavra.push(html`<span class="s">${ac ? html`<em>${ac}</em>` : ''}${n.silaba === '_' ? '\u200b' : n.silaba}</span>`); if (n.espaco || i === l.notas.length - 1) { saida.push(html`<span class="palavra">${palavra}</span> `); palavra = []; } });
  return html`${abre ? html`<h3>${l.parte}</h3>` : ''}<p>${saida}</p>`; });
const mapaDe = (m, d, modo) => { const v = m.linhas.map(l => d.linhas[`${m.id}-${modo}-${l.n}`]); if (!v.some(x => x !== undefined)) return '';
  const ruins = v.filter(x => x !== undefined && x < LIMITE).length, medidas = v.filter(x => x !== undefined).length;
  return html`<div class="mapa-musica"><p><b>${modo === 'canto' ? 'Canto' : 'Violão'}</b><small>${medidas} de ${v.length} frases medidas, ${ruins ? `${ruins} para treinar` : 'todas firmes'}</small></p><div>${m.linhas.map((l, i) => html`<i class="${v[i] === undefined ? '' : v[i] >= LIMITE ? 'firme' : 'treinar'}" style="flex:${l.fim - l.inicio}" title="${texto(l)}: ${v[i] === undefined ? 'sem medida' : `${v[i]}%`}"></i>`)}</div></div>`; };
export const musica = {
  desenhar({ dados: d, estado }) {
    const m = achar(estado.id), t = escolherTom(m, d.voz, d.capo), e = estadoMusica(d, m.id), medidas = [mapaDe(m, d, 'violao'), mapaDe(m, d, 'canto')].filter(Boolean);
    return html`${cabecaVolta(m.titulo, m.sobre)}<div class="colunas"><div>
      <div class="modos">${[['violao', 'Tocar', e.violao], ['canto', 'Cantar', e.canto], ['juntos', 'Tocar e cantar', null]].map(([k, r, n]) => html`<button ${para('palco', { id: m.id, modo: k, batida: m.ritmo })}>${icone(k)}<b>${r}</b><small>${k === 'juntos' ? e.juntos ? 'já fez' : 'as duas coisas' : n !== undefined ? `${n}% no melhor dia` : 'ainda não medido'}</small></button>`)}</div>
      ${medidas.length ? html`<section><h2>Onde está firme</h2>${medidas}<p class="legenda"><span><i class="firme"></i>${LIMITE}% ou mais</span><span><i class="treinar"></i>treinar mais</span><span><i></i>sem medida</span></p></section>` : ''}
      <dl class="ficha-musica"><div><dt>Dificuldade</dt><dd>${NIVEIS[m.nivel]}</dd></div><div><dt>Duração</dt><dd>${relogio(segundosDe(m))}</dd></div><div><dt>Tom na sua voz</dt><dd>${nomeNota(t.tonica)} maior</dd></div><div><dt>Capotraste</dt><dd>${t.capo ? `casa ${t.capo}` : 'não precisa'}</dd></div></dl>
      <section><h2>Acordes</h2><div class="acordes-musica">${m.lista.map(a => html`<button ${para('ferramenta', { f: 'acordes', n: a })}>${diagrama(a, { canhoto: d.canhoto })}<b>${ACORDES[a].nome}</b><small>${{ firme: 'conferido', visto: 'já aprendeu', novo: 'novo para você' }[estadoAcorde(d, a)]}</small></button>`)}</div></section>
      <section><h2>Ritmo sugerido</h2><p>${BATIDAS[m.ritmo].nome}, a ${m.bpm} batidas por minuto.</p>${setas(m.ritmo)}</section>
      </div><div><section><h2>Letra e cifra</h2><div class="cifrada">${cifrada(m)}</div><p class="nota">${m.credito}</p></section></div></div>`;
  },
};
