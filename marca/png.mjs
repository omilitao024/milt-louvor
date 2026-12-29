// Exporta os SVGs em PNG com fundo transparente. Rode: node marca/png.mjs (precisa do Playwright).
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), pasta = new URL('.', import.meta.url).pathname;
mkdirSync(pasta + 'png', { recursive: true });
const b = await chromium.launch(), p = await b.newPage();
const foto = async (arquivo, l, a, saida) => { await p.setViewportSize({ width: l, height: a }); await p.setContent(`<body style="margin:0;background:transparent">${readFileSync(`${pasta}logo/${arquivo}.svg`, 'utf8').replace('<svg', '<svg style="display:block;width:100vw;height:100vh"')}`); await p.screenshot({ path: pasta + saida, omitBackground: true }); };
for (const f of readdirSync(pasta + 'logo').map(f => f.replace('.svg', ''))) {
  const [, , l, a] = readFileSync(`${pasta}logo/${f}.svg`, 'utf8').match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), k = (f.startsWith('icone') ? 1024 : f.startsWith('simbolo') ? 1200 : 2000) / Math.max(l, a);
  await foto(f, Math.round(l * k), Math.round(a * k), `png/${f}.png`);
}
for (const [f, t, s] of [['icone', 180, 'icone-180'], ['icone', 192, 'icone-192'], ['icone', 512, 'icone-512'], ['icone-recorte', 512, 'icone-recorte-512']]) await foto(f, t, t, `${s}.png`);
await b.close();
