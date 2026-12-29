import { ACORDES, CORDAS, mapaDeNotas, notasDe, SOLTAS } from '../acordes.js';
import { mediana, reconhecer } from '../dsp.js';
import { diagrama, montagem, naoToca } from '../desenhos.js';
import { abrir } from '../ouvido.js';
import { acordar, cordaPorCorda, dedilhar } from '../som.js';
import { lerAcorde } from '../confianca.js';
import { $, falar, html, peca, repetir } from './base.js';
const CURSO = ['Em', 'G', 'D', 'C', 'Am'];

/** Diagrama de um acorde, com som e correção pelo microfone. */
export default function acorde(el, { nome }, app) {
  const a = ACORDES[nome], notas = notasDe(nome), canhoto = app.dados.canhoto;
  let ouvido = null, parar = null, estados = [];
  const fala = t => falar($(el, '.ordem'), t);
  peca(el, html`<div class="acorde">
    <div class="acorde-topo"><div class="desenho">${diagrama(nome, { canhoto })}</div>
      <div><h3>${a.nome} <small>${nome}</small></h3><ol>${montagem(nome)}</ol>${naoToca(nome).length ? html`<p class="nota">O x no desenho mostra o que não se toca: ${naoToca(nome).join(' e ')} corda.</p>` : html`<p class="nota">Toque as seis cordas.</p>`}</div></div>
    <p class="ordem" aria-live="polite">Monte o acorde e deixe o app conferir.</p>
    <div class="botoes lado"><button data-t="ouvir">Ouvir o acorde</button><button data-t="arpejo">Ouvir corda por corda</button></div>
    <button class="principal" data-t="cordas">Conferir corda por corda</button><button data-t="batida">Conferir a batida</button></div>`, {
    async ouvir() { desligar(); await acordar(); dedilhar(nome); },
    async arpejo() { desligar(); await acordar(); cordaPorCorda(nome); },
    async cordas(b) {
      if (ouvido) { desligar(); return; }
      ouvido = await abrir(); if (!el.isConnected) return desligar();
      b.textContent = 'Parar'; estados = notas.map(() => ''); porCorda();
    },
    async batida(b) {
      if (ouvido) { desligar(); return; }
      ouvido = await abrir(); if (!el.isConnected) return desligar();
      b.textContent = 'Parar'; porBatida();
    },
  }, app);
  const pintar = () => { $(el, '.desenho').innerHTML = diagrama(nome, { canhoto, estados }); };

  // Uma corda de cada vez: é a forma mais segura de achar o dedo que está errado.
  function porCorda() {
    const fila = notas.map((n, i) => n === null ? -1 : i).filter(i => i >= 0), erros = [];
    let k = 0, lidas = [], silencio = 0, mudas = 0, julgada = false;
    const vez = () => { lidas = []; julgada = false; mudas = 0; const i = fila[k]; estados[i] = 'vez'; pintar();
      fala(`Segure o acorde e toque só a ${CORDAS[i].ordem} corda (${CORDAS[i].nome}${CORDAS[i].dica ? `, ${CORDAS[i].dica}` : ''}).`); };
    const seguir = () => { if (++k < fila.length) vez(); else {
      const ruins = [...new Set(erros)];
      desligar(); pintar(); if (!ruins.length) app.marcar(`acorde-${nome}`);
      fala(ruins.length ? `Todas soaram. Capriche mais na ${ruins.map(i => CORDAS[i].ordem).join(' e na ')} corda, que deu trabalho.` : `${a.nome} limpo, corda por corda. Agora confira a batida.`); } };
    vez();
    parar = repetir(() => {
      const i = fila[k], casa = a.casas[i], r = ouvido.ler();
      if (!r || r.clareza < .86) {
        // Barulho sem nota clara: corda abafada.
        const v = ouvido.volume();
        if (v > .02) mudas++; else { silencio++; lidas = []; if (silencio > 6) julgada = false; }
        if (mudas > 9 && !julgada) { julgada = true; mudas = 0; erros.push(i); fala(`A ${CORDAS[i].ordem} corda saiu abafada. ${casa ? 'Aperte mais perto do traste, com a ponta do dedo.' : 'Um dedo vizinho está encostando nela. Curve mais os dedos.'} Toque de novo.`); }
        return;
      }
      silencio = 0; lidas.push(r.midi); if (lidas.length > 8) lidas.shift();
      if (lidas.length < 6 || Math.max(...lidas) - Math.min(...lidas) > .5) return;
      const m = mediana(lidas), d = m - notas[i];
      if (Math.abs(d) <= .45) { estados[i] = 'certa'; pintar(); navigator.vibrate?.(20); seguir(); return; }
      if (julgada || fila.slice(0, k).some(j => Math.abs(m - notas[j]) < .5)) return; // é uma corda anterior ainda soando
      julgada = true; erros.push(i);
      const c = Math.round(m - SOLTAS[i]);
      fala(c === 0 && casa ? `A ${CORDAS[i].ordem} corda soou solta. Aperte a casa ${casa} com mais firmeza e toque de novo.`
        : c > 0 && c <= 5 ? `Soou a casa ${c}. ${casa ? `Leve o dedo para a casa ${casa}` : 'Essa corda fica solta: tire o dedo dela'} e toque de novo.`
        : `Ouvi outra nota. Toque só a ${CORDAS[i].ordem} corda. Se repetir, confira a afinação.`);
    });
  }
  function porBatida() {
    const mapa = mapaDeNotas(CURSO.includes(nome) ? CURSO : [...CURSO, nome]);
    let quieto = true, piso = .008, desde = 0, seguidas = 0, votos = [];
    fala('Passe a mão em todas as cordas do acorde, uma vez, e deixe soar.');
    parar = repetir(() => {
      const v = ouvido.volume(), t = Date.now();
      piso = Math.max(.008, Math.min(.05, ouvido.ruido() * 1.8)); if (v < piso) { quieto = true; desde = 0; votos = []; return; }
      if (quieto) { quieto = false; desde = t; votos = []; return; }
      if (!desde || t - desde < 380) return;
      const s = ouvido.semitons(); if (s) votos.push(reconhecer(s, mapa));
      if (votos.length < 7) return;
      desde = 0;
      const media = mediana(votos.map(x => x.lista.find(y => y.nome === nome).nota)), lidos = votos.map(x => lerAcorde(x, nome)), certo = lidos.filter(x => x.tipo === 'certo').length >= 4;
      const outro = lidos.find(x => x.tipo === 'outro')?.nome, duvida = lidos.filter(x => x.tipo === 'duvida').length >= 4;
      seguidas = certo && media >= .76 ? seguidas + 1 : 0;
      fala(seguidas >= 3 ? `${a.nome}, três vezes seguidas. Esse acorde é seu.` : certo && media >= .76 ? `Isso é ${a.nome}. Repita: ${seguidas} de 3.`
        : certo ? `Já parece ${a.nome}, mas alguma corda não está limpa. Confira corda por corda.`
        : duvida ? 'Não ouvi com clareza suficiente para dizer. Toque mais forte, perto do microfone, e deixe soar.'
        : outro ? `Soou mais como ${ACORDES[outro].nome}. Veja os dedos no desenho e tente de novo.` : 'Não reconheci o acorde. Confira a afinação e depois corda por corda.');
      if (seguidas >= 3) app.marcar(`acorde-${nome}`);
    }, 60);
  }
  function desligar() {
    parar?.(); ouvido?.fechar(); parar = ouvido = null;
    if (!el.isConnected) return;
    $(el, '[data-t=cordas]').textContent = 'Conferir corda por corda'; $(el, '[data-t=batida]').textContent = 'Conferir a batida';
  }
  return desligar;
}
