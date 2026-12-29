// Corda dedilhada por modelo físico (Karplus-Strong): um ruído curto que circula e vai amaciando.
export function corda(freq, taxa, segundos = 2.6, brilho = .5, acaso = Math.random) {
  const n = Math.floor(taxa * segundos), saida = new Float32Array(n), periodo = taxa / freq - .5, L = Math.floor(periodo), resto = periodo - L;
  const anel = new Float32Array(L + 1);
  let suave = 0;
  for (let i = 0; i <= L; i++) { suave += brilho * ((acaso() * 2 - 1) - suave); anel[i] = suave; }
  const media = anel.reduce((a, b) => a + b, 0) / anel.length;
  for (let i = 0; i <= L; i++) anel[i] -= media;
  const perda = .5 ** (1 / (freq * (freq < 150 ? 1.1 : .75))); // tempo para cair pela metade
  // Atraso de L amostras + meia amostra do filtro + a fração que falta (passa-tudo), para afinar com exatidão.
  const c = (1 - resto) / (1 + resto);
  let i = 0, xAnt = 0, yAnt = 0, forte = 0;
  const fila = anel.slice(0, L); let ant = fila[L - 1];
  for (let k = 0; k < n; k++) {
    const x = fila[i], filtrado = perda * (x + ant) / 2; ant = x;
    const y = c * filtrado + xAnt - c * yAnt; xAnt = filtrado; yAnt = y;
    fila[i] = y; i = i + 1 === L ? 0 : i + 1;
    saida[k] = x; if (Math.abs(x) > forte) forte = Math.abs(x);
  }
  const ataque = taxa * .002, fim = taxa * .05;
  for (let k = 0; k < n; k++) saida[k] = saida[k] / (forte || 1) * Math.min(1, k / ataque, (n - k) / fim);
  return saida;
}
