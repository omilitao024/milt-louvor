// O palco: a letra anda, os acordes trocam na hora certa e o app corrige violão ou voz.
import { ACORDES, mapaDeNotas } from '../acordes.js';
import { julgarTrecho, lerAcorde, vozConfiavel } from '../confianca.js';
import { corrigir, reconhecer } from '../dsp.js';
import { diagrama } from '../desenhos.js';
import { escolherTom, musica, ondeFica, texto, treino } from '../musicas.js';
import { abrir, ATRASO } from '../ouvido.js';
import { $, falar, html, peca, repetir } from '../pecas/base.js';
import { Faixa, oitavaDe } from '../pecas/faixa.js';
import { conselho } from '../pecas/frase.js';
import { BATIDAS, setas } from '../pecas/simples.js';
import { treinando } from '../pratica.js';
import { LIMITE } from '../progresso.js';
import { acordar, cantar, clique, dedilhar, Relogio } from '../som.js';

const MODOS = { violao: 'Violão', canto: 'Canto', juntos: 'Juntos' };

export default function palco(el, props, app) {
  const m = props.treino ? treino(props.treino) : musica(props.id), d = app.dados, mapa = mapaDeNotas(['Em', 'G', 'D', 'C', 'Am']);
  const op = { modo: props.modo ?? 'violao', parte: props.parte ?? (m.treino ? 'tudo' : 0), bpm: Math.round(m.bpm * (props.devagar ?? 1)), batida: props.batida ?? 'lenta', violao: true, voz: true, clique: true, corrige: false, fone: false, repete: false, foco: null };
  // Quem só toca não precisa de capotraste; ele serve para achar o tom de quem canta.
  const tomDe = () => m.treino ? { capo: 0, tonica: 55 } : escolherTom(m, d.voz, d.capo && op.modo !== 'violao');
  let tom = tomDe(), relogio = null, ouvido = null, quadro = 0, parar = null, linha = -1, faixa = null, res = novoResultado(), ultimoAcorde = null, trava = null;
  function novoResultado() { return { voz: {}, violao: new Map(), ouvidas: [] }; }
  // Trechos: a música toda, ou cada estrofe com o refrão que vem depois.
  const trechos = []; m.linhas.forEach(l => { if (trechos.at(-1)?.nome !== l.parte) trechos.push({ nome: l.parte, de: l.n, ate: l.n }); else trechos.at(-1).ate = l.n; });
  const unicos = trechos.filter((t, i) => trechos.findIndex(x => x.nome === t.nome) === i);
  const faixaDe = () => op.foco !== null ? [op.foco, op.foco] : op.parte === 'tudo' ? [0, m.linhas.length - 1] : [unicos[op.parte].de, unicos[op.parte].ate];
  const emSeg = l => l.notas.map(n => ({ midi: tom.tonica + n.grau, inicio: n.b * 60 / op.bpm, fim: (n.b + n.dur) * 60 / op.bpm, silaba: n.silaba }));

  peca(el, html`<div class="palco"><header><button class="fechar" data-t="sair" aria-label="Sair">×</button><div><strong>${m.titulo}</strong><small class="tom"></small></div><button class="opcoes" data-t="opcoes">Ajustar</button></header>
    ${m.treino ? '' : html`<div class="mapa"><div role="group" aria-label="Frases da música. Toque em uma para treinar só ela">${m.linhas.map(l => html`<button data-t="foco" data-m="${l.n}" style="flex:${l.fim - l.inicio}" aria-label="Frase ${l.n + 1}: ${texto(l)}"><i></i></button>`)}</div><p><span></span><button data-t="repete" aria-pressed="false">Repetir</button></p></div>`}
    <div class="cena"></div><div class="letra" tabindex="0">${m.linhas.map(l => verso(l))}</div>
    <p class="ordem" aria-live="polite"></p>
    <footer>${m.treino ? '' : html`<div class="escolha" role="group" aria-label="O que treinar">${Object.entries(MODOS).map(([k, n]) => html`<button data-t="modo" data-v="${k}">${n}</button>`)}</div>`}
      <div class="comando"><div class="ritmo"><button data-t="menos" aria-label="Mais devagar">−</button><p><b></b><small></small></p><button data-t="mais" aria-label="Mais rápido">+</button></div>
        <button class="tocar" data-t="tocar" aria-label="Tocar"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M7 4.5v15l12-7.5z"/><path class="q" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg></button>
        <button class="corrige" data-t="corrige" aria-pressed="false"><b>Corrigir</b><small>microfone</small></button></div></footer></div>`, {
    sair: () => app.voltar(),
    tocar: () => relogio ? desligar() : comecar(),
    modo(b) { desligar(); op.modo = b.dataset.v; op.corrige = false; pintar(); },
    foco(b) { desligar(); const n = +b.dataset.m; op.foco = op.foco === n ? null : n; op.repete = op.foco !== null; pintar(); }, repete() { op.repete = !op.repete; pintarMapa(); },
    menos: () => mudar(-4), mais: () => mudar(4),
    corrige() { if (op.modo === 'juntos') return falar($(el, '.ordem'), 'Com voz e violão ao mesmo tempo o microfone mistura os dois. Corrija um de cada vez.'); desligar(); op.corrige = !op.corrige; pintar(); },
    opcoes: () => { desligar(); folha(); },
    async linha(b) { if (relogio || !m.linhas[+b.dataset.n].notas.length) return; app.abrirFolha('Treinar esta frase', html`<div data-peca="frase" data-props="${JSON.stringify({ musica: m.id, linha: +b.dataset.n })}"></div>`); },
  }, app);
  function verso(l) {
    if (m.treino) return html`<div class="linha compassos" data-n="${l.n}">${m.acordes.filter(a => a.b >= l.inicio && a.b < l.fim).map(a => html`<span class="compasso" data-b="${a.b}">${a.nome}</span>`)}</div>`;
    const abre = l.n === 0 || m.linhas[l.n - 1].parte !== l.parte, saida = []; let palavra = [];
    l.notas.forEach((n, i) => {
      const ac = m.acordes.filter(a => a.b >= n.b - 1e-6 && a.b < n.b + n.dur - 1e-6);
      palavra.push(html`<span class="s" data-i="${i}">${ac.length ? html`<em>${ac.map(a => a.nome).join(' ')}</em>` : ''}${n.silaba === '_' ? '\u00a0' : n.silaba}</span>`);
      if (n.espaco || i === l.notas.length - 1) { saida.push(html`<span class="palavra">${palavra}</span> `); palavra = []; }
    });
    return html`${abre ? html`<h3 data-parte="${l.n}">${l.parte}</h3>` : ''}<button class="linha" data-t="linha" data-n="${l.n}">${saida}</button>`;
  }
  const mudar = x => { desligar(); op.bpm = Math.max(36, Math.min(140, op.bpm + x)); pintar(); };
  function pintar() {
    const [a, z] = faixaDe(), palcoEl = $(el, '.palco'); tom = tomDe(); treinando(m.treino ? 'violao' : op.modo); pintarMapa(); palcoEl.dataset.modo = op.modo;
    falar($(el, '.tom'), m.treino ? 'Uma batida em cada troca' : op.modo === 'canto' ? `Tom ajustado para a sua voz` : tom.capo ? `Capotraste na casa ${tom.capo}` : 'Sem capotraste');
    falar($(el, '.comando .ritmo b'), `${Math.round(op.bpm / m.bpm * 100)}%`); falar($(el, '.comando .ritmo small'), `${op.bpm} por min`);
    el.querySelectorAll('[data-t=modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === op.modo));
    const c = $(el, '.corrige'); c.setAttribute('aria-pressed', op.corrige); falar($(c, 'small'), op.corrige ? 'ligado' : 'microfone');
    el.querySelectorAll('.linha,[data-parte]').forEach(l => { const n = +(l.dataset.n ?? l.dataset.parte); l.classList.toggle('fora', n < a || n > z); });
    faixa?.fechar(); faixa = null; ultimoAcorde = null;
    if (op.modo === 'canto') { $(el, '.cena').innerHTML = '<canvas aria-hidden="true"></canvas>'; faixa = new Faixa($(el, '.cena canvas'), emSeg(m.linhas[a])); }
    else { $(el, '.cena').innerHTML = html`<div class="agora"></div><div class="proximo"><small></small><div></div></div>${setas(op.batida)}`; mostrarAcorde(primeiroAcorde()); }
    falar($(el, '.ordem'), op.corrige ? op.modo === 'canto' ? op.fone ? 'Cante junto. A correção aparece no fim de cada frase.' : 'Sem fone, o app só dá a primeira nota e fica quieto para ouvir você.' : 'Toque uma vez em cada troca. O app confere acorde por acorde.' : '');
  }
  /** O mapa da música: uma barra por frase, na cor do último resultado neste modo. */
  function pintarMapa() {
    if (m.treino) return; const [a, z] = faixaDe(), modo = op.modo === 'canto' ? 'canto' : 'violao'; let ruins = 0, medidas = 0;
    el.querySelectorAll('[data-m]').forEach(b => { const n = +b.dataset.m, v = op.modo === 'juntos' ? undefined : d.linhas[`${m.id}-${modo}-${n}`]; if (b.dataset.t !== 'foco') return;
      if (v !== undefined) { medidas++; if (v < LIMITE) ruins++; } b.className = `${n < a || n > z ? 'longe' : ''} ${v === undefined ? '' : v >= LIMITE ? 'firme' : 'treinar'} ${n === linha && relogio ? 'vez' : ''}`; b.setAttribute('aria-pressed', op.foco === n); });
    falar($(el, '.mapa span'), op.foco !== null ? `Só a frase ${op.foco + 1}` : medidas ? ruins ? `${ruins} ${ruins === 1 ? 'frase' : 'frases'} para treinar` : 'Tudo firme até aqui' : 'Toque numa barra para treinar só uma frase');
    const r = $(el, '[data-t=repete]'); r.setAttribute('aria-pressed', op.repete); falar(r, op.repete ? 'Repetindo' : 'Repetir');
  }
  const primeiroAcorde = () => { const b = m.linhas[faixaDe()[0]].inicio; return m.acordes.find(a => a.fim > b); };
  function mostrarAcorde(a) {
    if (!a || a === ultimoAcorde || op.modo === 'canto') return; ultimoAcorde = a;
    const prox = m.acordes.slice(m.acordes.indexOf(a) + 1).find(x => x.nome !== a.nome);
    $(el, '.agora').innerHTML = html`${diagrama(a.nome, { canhoto: d.canhoto })}<b>${ACORDES[a.nome].nome}</b>`;
    $(el, '.proximo small').textContent = prox ? 'Depois' : 'Último'; $(el, '.proximo div').innerHTML = prox ? html`${diagrama(prox.nome, { canhoto: d.canhoto })}<b>${prox.nome}</b>` : '';
  }
  function folha() {
    const chave = (nome, rotulo, ligado) => html`<label class="marcar"><input type="checkbox" data-op="${nome}" ${ligado ? html`checked` : ''}>${rotulo}</label>`;
    app.abrirFolha('Ajustar', html`${m.treino ? '' : html`<label>Trecho<select data-op="parte" id="trecho"><option value="tudo">Música toda</option>${unicos.map((t, i) => html`<option value="${i}" ${op.parte === i ? html`selected` : ''}>${t.nome}</option>`)}</select></label>`}
      <label>Velocidade: <output>${op.bpm} batidas por minuto</output><input type="range" id="velocidade" min="${Math.round(m.bpm * .5)}" max="${Math.round(m.bpm * 1.3)}" value="${op.bpm}"></label>
      <label>Batida do violão<select data-op="batida" id="batida">${Object.entries(BATIDAS).map(([k, b]) => html`<option value="${k}" ${op.batida === k ? html`selected` : ''}>${b.nome}</option>`)}</select></label>
      ${chave('violao', 'Ouvir o violão', op.violao)}${m.treino ? '' : chave('voz', 'Ouvir a voz-guia', op.voz)}${chave('clique', 'Ouvir a marcação do tempo', op.clique)}
      ${chave('fone', 'Estou de fone (o app toca junto enquanto corrige)', op.fone)}
      <p class="nota">${m.credito ?? ''}</p><button class="principal" data-acao="fecharFolha">Pronto</button>`, folhaEl => {
      if (op.parte === 'tudo' && $(folhaEl, '#trecho')) $(folhaEl, '#trecho').value = 'tudo';
      $(folhaEl, '#velocidade').oninput = e => { op.bpm = +e.target.value; falar($(folhaEl, 'output'), `${op.bpm} batidas por minuto`); pintar(); };
      folhaEl.onchange = e => { const c = e.target.dataset.op; if (!c) return; if (c === 'parte') op.foco = null; op[c] = e.target.type === 'checkbox' ? e.target.checked : c === 'parte' && e.target.value !== 'tudo' ? +e.target.value : e.target.value; pintar(); };
    });
  }
  async function comecar() {
    const [a, z] = faixaDe(), ini = m.linhas[a].inicio, fim = m.linhas[z].fim, corrige = op.corrige;
    if (corrige) { ouvido = await abrir(); if (!el.isConnected) return desligar(); } else await acordar();
    try { trava = await navigator.wakeLock?.request('screen'); } catch { /* sem permissão */ }
    const quieto = corrige && !op.fone, spb = 60 / op.bpm, ev = [], canta = op.modo !== 'violao' && op.voz && !quieto, toca = op.violao && !quieto, forma = b => (((b - m.anacruse) % 4) + 4) % 4;
    const inicioReal = ini - 4 - forma(ini); // um compasso de contagem, mais o que falta até a primeira sílaba
    for (let b = inicioReal; b < fim; b++) if (b < ini || op.clique && !quieto) ev.push({ b, faz: t => clique(t, forma(b) === 0) });
    if (canta || op.modo === 'violao' && op.voz && !quieto && !m.treino) for (const l of m.linhas.slice(a, z + 1)) for (const n of l.notas) ev.push({ b: n.b, faz: t => cantar(tom.tonica + n.grau, t, n.dur * spb * .94, op.modo === 'violao' ? .09 : .17) });
    if (corrige && op.modo === 'canto') ev.push({ b: inicioReal, faz: t => cantar(tom.tonica + m.linhas[a].notas[0].grau, t, spb * 3, .14) });
    if (toca) for (const c of m.acordes) for (let b = Math.floor(c.b); b < c.fim; b += .5) {
      if (b < c.b || b < ini || b >= fim) continue;
      const g = BATIDAS[op.batida].golpes.find(x => x[0] === forma(b)), troca = b === c.b;
      if (op.batida === 'lenta' ? troca || g : g || troca) ev.push({ b, faz: t => dedilhar(c.nome, t, { capo: tom.capo, sobe: g?.[1] === 'u' && !troca, volume: g?.[1] === 'u' && !troca ? .13 : .21 }) });
    }
    res = novoResultado(); linha = -1; const voz = []; el.querySelectorAll('.s,.compasso').forEach(s => { s.className = s.classList[0]; });
    relogio = new Relogio({ bpm: op.bpm, eventos: ev, comeco: inicioReal, fim: fim + (corrige ? 1 : .4), aoFim: () => { desligar(); if (op.repete && !corrige) { app.praticou(); comecar(); return; } acabou(corrige); } }).iniciar();
    $(el, '.palco').classList.add('tocando'); if (corrige) falar($(el, '.ordem'), 'Ouvindo você.');
    const seg = b => b * spb;
    if (corrige) parar = repetir(() => {
      const b = relogio.batida(), t = seg(b) - ATRASO;
      if (op.modo === 'canto') {
        if (b < ini - .4) return;
        voz.push({ t, v: ouvido.volume(), midi: ouvido.ler(2048)?.midi ?? null });
        for (const l of m.linhas.slice(a, z + 1)) if (!res.voz[l.n] && t > seg(l.fim) + .3) julgarLinha(l, voz, seg);
      } else {
        const c = m.acordes.find(x => b >= x.b && b < x.fim); if (!c || b < ini || c.b >= fim || (b - c.b) * spb < .45) return;
        const r = res.violao.get(c) ?? { sons: 0, certos: 0, duvidas: 0, outros: {} }; res.violao.set(c, r);
        if (ouvido.volume() < Math.max(.006, Math.min(.05, ouvido.ruido() * 1.5))) return; const s = ouvido.semitons(tom.capo); if (!s) return;
        const q = lerAcorde(reconhecer(s, mapa), c.nome); r.sons++; if (q.tipo === 'certo') r.certos++; else if (q.tipo === 'duvida') r.duvidas++; else r.outros[q.nome] = (r.outros[q.nome] ?? 0) + 1;
        falar($(el, '.ordem'), r.certos >= 3 ? `${ACORDES[c.nome].nome} certo` : r.sons > 6 && r.duvidas > r.sons * .6 ? 'Não estou ouvindo com clareza' : r.sons > 6 && !r.certos ? 'Confira este acorde' : 'Ouvindo você.');
      }
    }, op.modo === 'canto' ? 35 : 80);
    const anda = () => {
      if (!relogio) return; const b = relogio.batida(), l = m.linhas.find(x => b < x.fim - 1e-3 && x.n >= a) ?? m.linhas[z];
      if (l.n !== linha && l.n <= z) { linha = l.n; pintarMapa(); el.querySelectorAll('.linha').forEach(x => x.classList.toggle('vez', +x.dataset.n === linha));
        const q = $(el, `.linha[data-n="${linha}"]`), caixa = $(el, '.letra'); caixa.scrollTo({ top: q.offsetTop - caixa.offsetTop - caixa.clientHeight * .28, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (faixa) { faixa.trocar(emSeg(l)); faixa.voz = voz; } }
      const q = $(el, `.linha[data-n="${linha}"]`); q?.querySelectorAll('.s').forEach(s => { const n = l.notas[+s.dataset.i]; s.classList.toggle('soa', b >= n.b && b < n.b + n.dur); s.classList.toggle('foi', b >= n.b); });
      q?.querySelectorAll('.compasso').forEach(s => s.classList.toggle('soa', b >= +s.dataset.b && b < +s.dataset.b + 4));
      if (faixa) { faixa.cursor = b >= l.inicio ? seg(b) : null; if (corrige) faixa.oitava = oitavaDe(voz, faixa.notas); faixa.desenhar(); }
      else { mostrarAcorde(m.acordes.find(x => b < x.fim && x.fim > ini) ?? ultimoAcorde); const f = Math.floor(forma(b) * 2) / 2; el.querySelectorAll('.setas [data-m]').forEach(s => s.classList.toggle('vez', +s.dataset.m === f)); }
      quadro = requestAnimationFrame(anda);
    };
    anda();
  }
  function julgarLinha(l, voz, seg) {
    const alvo = emSeg(l), dela = voz.filter(v => v.t > seg(l.inicio) - .3 && v.t < seg(l.fim) + .3), fe = vozConfiavel(alvo, dela), r = corrigir(alvo, dela); r.fe = fe; r.cantou &&= fe.ok; res.voz[l.n] = r;
    l.notas.forEach((n, i) => { const s = $(el, `.linha[data-n="${l.n}"] .s[data-i="${i}"]`); if (s && r.cantou) { s.classList.add(r.notas[i].estado.split('-')[0]); const lado = r.notas[i].estado.split('-')[1]; if (lado) s.classList.add(lado); } });
  }
  function acabou(corrige) {
    app.praticou();
    if (!corrige) { falar($(el, '.ordem'), m.treino ? 'Fim do treino.' : 'Fim. Toque de novo ou ligue o Corrigir.'); if (!m.treino && op.foco === null) app.marcar(`musica-${m.id}-${op.modo}`); return; }
    if (op.modo === 'canto') {
      const [a, z] = faixaDe(), julgadas = m.linhas.slice(a, z + 1).filter(l => res.voz[l.n]), linhas = julgadas.filter(l => res.voz[l.n].cantou), puladas = julgadas.length - linhas.length;
      const certas = linhas.reduce((s, l) => s + res.voz[l.n].acertos, 0), todas = linhas.reduce((s, l) => s + l.notas.length, 0), pct = todas ? Math.round(certas / todas * 100) : 0;
      if (!linhas.length) return falar($(el, '.ordem'), julgadas.length ? res.voz[julgadas[0].n].fe.texto : 'Não ouvi sua voz. Chegue mais perto do microfone.');
      for (const l of linhas) d.linhas[`${m.id}-canto-${l.n}`] = Math.round(res.voz[l.n].acertos / l.notas.length * 100);
      app.registrar('canto', pct);
      // Só vale como nota da música quando o app ouviu bem a maior parte dela.
      if (op.foco === null && linhas.length >= julgadas.length * .7) app.nota(`musica-${m.id}-canto`, pct); pintarMapa();
      const ruins = linhas.map(l => ({ l, r: res.voz[l.n] })).filter(x => x.r.acertos < x.l.notas.length).sort((x, y) => x.r.acertos / x.l.notas.length - y.r.acertos / y.l.notas.length).slice(0, 3);
      app.abrirFolha('Como foi seu canto', html`<p class="placar"><b>${pct}%</b> das notas afinadas</p>${puladas ? html`<p class="nota">${puladas === 1 ? 'Uma frase ficou' : `${puladas} frases ficaram`} sem correção, porque não ouvi com clareza.</p>` : ''}${ruins.length ? html`<h3>Treine estas frases</h3><ul class="lista">${ruins.map(({ l, r }) => { const i = r.notas.map((n, k) => [n, k]).filter(([n]) => n.estado !== 'certa').sort((x, y) => Math.abs(y[0].cents) - Math.abs(x[0].cents))[0][1];
        return html`<li><button data-frase="${JSON.stringify({ musica: m.id, linha: l.n })}"><span><strong>${texto(l)}</strong><small>${conselho(r.notas[i], ondeFica(l.notas, i))}</small></span><span>${r.acertos}/${l.notas.length}</span></button></li>`; })}</ul>` : html`<p>Todas as notas no lugar. Glória a Deus!</p>`}`,
      f => { f.querySelectorAll('[data-frase]').forEach(b => { b.onclick = () => app.abrirFolha('Treinar esta frase', html`<div data-peca="frase" data-props="${b.dataset.frase}"></div>`); }); });
    } else {
      const por = {}; for (const [c, r] of res.violao) { const p = por[c.nome] ??= { vezes: 0, certos: 0, mudos: 0, duvidas: 0, outros: {} }, j = julgarTrecho(r); p.vezes++; if (j === 'certo') p.certos++; else if (j === 'mudo') p.mudos++; else if (j === 'duvida') p.duvidas++; else for (const [k, v] of Object.entries(r.outros)) p.outros[k] = (p.outros[k] ?? 0) + v; }
      const l = Object.entries(por), todas = l.reduce((s, [, p]) => s + p.vezes, 0), duvidas = l.reduce((s, [, p]) => s + p.duvidas, 0), v = todas - duvidas, c = l.reduce((s, [, p]) => s + p.certos, 0), pct = v ? Math.round(c / v * 100) : 0;
      if (l.every(([, p]) => p.mudos === p.vezes)) return falar($(el, '.ordem'), 'Não ouvi o violão. Deixe o aparelho mais perto da boca do violão.');
      if (!todas || duvidas > todas / 2) return falar($(el, '.ordem'), 'Ouvi o violão, mas sem clareza para dizer o que está certo. Afine, chegue mais perto e toque um pouco mais forte.');
      if (!m.treino) { const [a, z] = faixaDe(); for (const x of m.linhas.slice(a, z + 1)) { const dela = [...res.violao].filter(([k]) => k.b < x.fim && k.fim > x.inicio + .5).map(([, r]) => julgarTrecho(r)).filter(j => j !== 'duvida'); if (dela.length) d.linhas[`${m.id}-violao-${x.n}`] = Math.round(dela.filter(j => j === 'certo').length / dela.length * 100); } }
      app.registrar('violao', pct); if (m.treino) app.nota(m.chave, pct); else if (op.foco === null) app.nota(`musica-${m.id}-violao`, pct); pintarMapa();
      app.abrirFolha('Como foi seu violão', html`<p class="placar"><b>${pct}%</b> das trocas certas</p>${duvidas ? html`<p class="nota">${duvidas === 1 ? 'Uma troca ficou' : `${duvidas} trocas ficaram`} de fora da conta, porque não ouvi com clareza.</p>` : ''}<ul class="lista">${l.map(([nome, p]) => { const outro = Object.entries(p.outros).sort((x, y) => y[1] - x[1])[0]?.[0];
        return html`<li><button data-acorde="${nome}"><span><strong>${ACORDES[nome].nome}</strong><small>${p.certos === p.vezes ? 'Sempre certo.' : p.mudos >= p.vezes - p.certos ? 'Faltou tocar em algumas trocas, ou chegou atrasado.' : p.duvidas >= p.vezes - p.certos ? 'Não ouvi com clareza em algumas trocas.' : outro && outro !== nome ? `Às vezes soou como ${ACORDES[outro].nome}. Pode ser troca atrasada ou dedo fora do lugar.` : 'Alguma corda não soou limpa.'}</small></span><span>${p.certos}/${p.vezes}</span></button></li>`; })}</ul>`,
      f => { f.querySelectorAll('[data-acorde]').forEach(b => { b.onclick = () => app.abrirFolha(ACORDES[b.dataset.acorde].nome, html`<div data-peca="acorde" data-props="${JSON.stringify({ nome: b.dataset.acorde })}"></div>`); }); });
    }
  }
  function desligar() {
    cancelAnimationFrame(quadro); parar?.(); relogio?.parar(); ouvido?.fechar(); trava?.release?.().catch(() => {}); relogio = ouvido = parar = trava = null;
    if (el.isConnected) { $(el, '.palco')?.classList.remove('tocando'); if (!m.treino && $(el, '.mapa')) pintarMapa(); }
  }
  pintar();
  return () => { desligar(); faixa?.fechar(); };
}
