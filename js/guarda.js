// Guarda o progresso. No app instalado fica no aparelho. Como página do Claude, fica na sua conta.
import { dia, migrar } from './progresso.js';
const CHAVE = 'milt-louvor';
export const noClaude = !!window.claude?.use;
export const hoje = dia;
let doc = null, gravando = null, denovo = false;
export const novos = () => ({ v: 2, nome: '', comecou: null, meta: 15, tema: 'auto', voz: { tipo: 'grave', min: 45, max: 62, medida: false }, capo: true, canhoto: false,
  feitas: {}, revisar: {}, dias: {}, tempo: {}, recordes: {}, ultimos: {}, notas: {}, linhas: {}, historico: [], conquistas: {} });
const completar = d => { const n = novos(), velho = d?.comecou && !d.v ? 1 : d?.v; return migrar({ ...n, ...d, v: velho ?? 2, voz: { ...n.voz, ...d?.voz } }); };
const esperar = (p, ms) => Promise.race([p, new Promise((_, f) => setTimeout(() => f(new Error('demorou')), ms))]);

export async function abrir() {
  if (!noClaude) {
    try { return completar(JSON.parse(localStorage.getItem(CHAVE) ?? '{}')); } catch { return novos(); }
  }
  const [db, usuario] = await esperar(Promise.all([window.claude.use('db'), window.claude.use('user')]), 20000);
  const id = await usuario?.id();
  if (!db || !id) throw new Error('sem acesso');
  const d = db.doc(`data/users/${id}/geral`);
  // Uma cópia guardada no navegador pode estar velha: só vale a resposta que veio do servidor.
  const dados = await esperar(new Promise((ok, falha) => {
    const sair = d.onSnapshot(foto => {
      if (foto.metadata.fromCache) return;
      ok(completar(foto.exists ? JSON.parse(JSON.stringify(foto.data())) : {})); setTimeout(() => sair?.());
    }, falha);
  }), 20000);
  doc = d;
  return dados;
}
export async function salvar(dados) {
  if (!noClaude) { try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch { throw new Error('Não foi possível guardar. Veja se há espaço livre no celular.'); } return; }
  if (!doc) return; // a pessoa escolheu continuar sem guardar
  if (gravando) { denovo = true; return gravando; }
  gravando = (async () => {
    try { do { denovo = false; await doc.set(JSON.parse(JSON.stringify(dados))); } while (denovo); }
    catch { throw new Error('Não foi possível guardar agora. Confira a internet.'); }
    finally { gravando = null; }
  })();
  return gravando;
}
