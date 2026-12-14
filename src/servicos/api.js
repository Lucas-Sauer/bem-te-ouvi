// SERVIÇO REST: única porta de comunicação com a API. Não conhece telas.
const API_BASE = 'https://bem-te-ouvi-steel.vercel.app';
const TIMEOUT_MS = 8000;

export class ErroApi extends Error {
  constructor(mensagem, status = 0) {
    super(mensagem);
    this.status = status; // 0 = sem comunicação (rede/timeout)
  }
}

async function requisicao(metodo, rota, corpo) {
  let resp;

  if (window.electronAPI) {
    resp = await window.electronAPI.request({ method: metodo, path: rota, body: corpo });
  } else {
    // Executando no navegador (npm run dev)
    try {
      const r = await fetch(API_BASE + rota, {
        method: metodo,
        headers: corpo ? { 'Content-Type': 'application/json' } : {},
        body: corpo ? JSON.stringify(corpo) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      resp = { ok: r.ok, status: r.status, dados: await r.json().catch(() => null) };
    } catch (e) {
      resp = { ok: false, status: 0, erro: e.message };
    }
  }

  if (!resp.ok) {
    throw new ErroApi(
      resp.status
        ? `O servidor respondeu com erro (HTTP ${resp.status}).`
        : 'Sem comunicação com o servidor. Verifique a conexão com a internet.',
      resp.status
    );
  }
  return resp.dados;
}

export const listarAves = () => requisicao('GET', '/api/aves');
export const cadastrarAve = (ave) => requisicao('POST', '/api/aves', ave);
export const atualizarAve = (id, ave) => requisicao('PUT', `/api/aves?id=${encodeURIComponent(id)}`, ave);
export const excluirAve = (id) => requisicao('DELETE', `/api/aves?id=${encodeURIComponent(id)}`);
