// A pista do canto: cada sílaba é uma barra na altura da nota, e a voz desenha uma onda por cima.
// As cores vêm do CSS do lugar onde a pista está (--nota, --nota-certa, --nota-quase, --nota-fora, --nota-muda, --voz, --texto-pista).
export class Faixa {
  /** notas: [{ midi, inicio, fim, silaba }] em segundos. */
  constructor(tela, notas) {
    Object.assign(this, { tela, notas, voz: [], estados: null, oitava: 0, cursor: null });
    this.obs = new ResizeObserver(() => this.desenhar()); this.obs.observe(tela);
  }
  trocar(notas) { Object.assign(this, { notas, voz: [], estados: null, cursor: null }); this.desenhar(); }
  fechar() { this.obs.disconnect(); }
  desenhar() {
    const { tela, notas } = this, L = tela.clientWidth, A = tela.clientHeight, k = devicePixelRatio || 1;
    if (!L || !notas.length) return;
    if (tela.width !== Math.round(L * k) || tela.height !== Math.round(A * k)) { tela.width = L * k; tela.height = A * k; }
    const c = tela.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, L, A);
    const ini = notas[0].inicio, fim = notas.at(-1).fim, graus = notas.map(n => n.midi);
    const meio = (Math.min(...graus) + Math.max(...graus)) / 2, alcance = Math.max(9, Math.max(...graus) - Math.min(...graus) + 5);
    const x = t => 10 + (t - ini) / (fim - ini) * (L - 20), y = m => A / 2 - (m - meio) / alcance * (A - 34);
    const css = getComputedStyle(tela), cor = n => css.getPropertyValue(`--${n}`).trim(), tinta = cor('texto-pista');
    c.lineCap = 'round'; c.textAlign = 'center'; c.font = '600 13px Figtree, sans-serif';
    let livre = -99;
    notas.forEach((n, i) => {
      const a = x(n.inicio) + 1.5, b = Math.max(a + 5, x(n.fim) - 1.5), e = this.estados?.[i]?.estado, tipo = e?.split('-')[0], agora = this.cursor !== null && this.cursor >= n.inicio && this.cursor < n.fim;
      c.fillStyle = cor(tipo ? `nota-${tipo}` : agora ? 'nota-agora' : 'nota');
      c.beginPath(); c.roundRect(a, y(n.midi) - 8, b - a, 16, 8); c.fill();
      if (n.silaba && n.silaba !== '_') { const m = (a + b) / 2, w = c.measureText(n.silaba).width; c.fillStyle = tinta;
        const px = Math.max(w / 2 + 2, Math.min(L - w / 2 - 2, m)); if (px - w / 2 > livre + 2) { c.fillText(n.silaba, px, y(n.midi) - 14); livre = px + w / 2; } }
      if (tipo === 'quase' || tipo === 'fora') { const s = e.endsWith('alta') ? 1 : -1, m = (a + b) / 2; c.strokeStyle = tinta; c.lineWidth = 2.5; // para onde ir
        c.beginPath(); c.moveTo(m, y(n.midi) + 14); c.lineTo(m, y(n.midi) + 26); c.moveTo(m - 4, y(n.midi) + (s > 0 ? 22 : 18)); c.lineTo(m, y(n.midi) + (s > 0 ? 26 : 14)); c.lineTo(m + 4, y(n.midi) + (s > 0 ? 22 : 18)); c.stroke(); }
    });
    c.strokeStyle = cor('voz'); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); let antes = null;
    for (const v of this.voz) {
      if (v.midi === null || v.t < ini - .4 || v.t > fim + .4) { antes = null; continue; }
      const px = Math.max(3, Math.min(L - 3, x(v.t))), py = Math.max(5, Math.min(A - 5, y(v.midi - this.oitava)));
      if (antes && v.t - antes.t < .13 && Math.abs(v.midi - antes.midi) < 3) c.lineTo(px, py); else { c.moveTo(px, py); c.lineTo(px + .1, py); }
      antes = v;
    }
    c.stroke();
    if (this.cursor !== null) { c.strokeStyle = tinta; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x(this.cursor), 4); c.lineTo(x(this.cursor), A - 4); c.stroke(); }
  }
}
/** Oitava provável de quem canta, para a linha da voz cair em cima das barras. */
export const oitavaDe = (voz, notas) => { const v = voz.filter(l => l.midi !== null).slice(-60); if (v.length < 4) return 0;
  const o = v.map(l => { const n = notas.find(x => l.t >= x.inicio && l.t < x.fim) ?? notas[0]; return 12 * Math.round((l.midi - n.midi) / 12); });
  return o.sort((a, b) => a - b)[o.length >> 1]; };
