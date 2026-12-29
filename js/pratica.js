// Conta o tempo de treino de verdade: só soma com a tela aberta e sinal de atividade (toque, som tocando ou microfone ligado).
import { dia } from './progresso.js';
const PARADO = 60000; let area = null, ultimo = 0, relogio = null, pendente = 0, app = null;
export const viva = () => { ultimo = Date.now(); };
export function ligarPratica(a) {
  app = a; for (const e of ['pointerdown', 'keydown']) addEventListener(e, viva, { passive: true });
  relogio ??= setInterval(() => {
    if (!area || document.hidden || Date.now() - ultimo > PARADO) return;
    const h = dia(), t = app.dados.tempo[h] ??= {}; t[area] = (t[area] ?? 0) + 1; pendente++;
    if (!app.dados.dias[h] && Object.values(t).reduce((s, x) => s + x, 0) >= 60) app.dados.dias[h] = 1; // um minuto já conta como dia de treino
    if (pendente >= 60) guardar();
  }, 1000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); });
}
/** area: 'violao', 'canto', 'juntos' ou null quando a tela não é de treino. */
export function treinando(nova) { if (area && !nova) guardar(); area = nova; if (nova) viva(); }
function guardar() { if (!pendente || !app.pronto) return; pendente = 0; app.salvar().catch(() => {}); }
