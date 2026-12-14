// REGRAS DE ACESSO A DADOS: combina a API com cache e registros locais.
import * as api from './api.js';
import { ler, gravar } from '../adaptadores/armazenamento.js';

const MOCK = [
  { id: 1, nome: 'Bem-te-vi', bioma: 'Mata Atlântica', data: '2026-11-05', nota: 'Visto no topo da árvore.' },
  { id: 2, nome: 'Tucano-toco', bioma: 'Amazônia', data: '2026-11-04', nota: 'Vocalização ao entardecer.' },
  { id: 3, nome: 'Sabiá-laranja', bioma: 'Cerrado', data: '2026-11-02', nota: 'Canto territorial perto do lago.' }
];

const mesmo = (a, b) => String(a) === String(b);

// Retorna { aves, offline }. Sem API, usa o último cache (ou dados de exemplo).
export async function obterAves() {
  let base;
  let offline = false;
  try {
    base = await api.listarAves();
    gravar('aves_cache', base);
  } catch {
    const cache = ler('aves_cache');
    base = cache.length ? cache : MOCK;
    offline = true;
  }

  const excluidas = ler('aves_excluidas');
  const unicas = new Map();
  [...ler('aves_customizadas'), ...base].forEach((ave) => {
    if (!excluidas.some((id) => mesmo(id, ave.id)) && !unicas.has(String(ave.id))) {
      unicas.set(String(ave.id), ave);
    }
  });
  return { aves: [...unicas.values()], offline };
}

// Salva na API e localmente. Retorna { api, local } (true/false para cada destino).
export async function salvarAve(ave) {
  let apiOk = true;
  try { await api.cadastrarAve(ave); } catch { apiOk = false; }
  const localOk = gravar('aves_customizadas', [ave, ...ler('aves_customizadas')]);
  return { api: apiOk, local: localOk };
}

// Atualiza na API (PUT) e localmente. O registro local tem prioridade sobre o da API na listagem.
export async function atualizarAve(ave) {
  let apiOk = true;
  try { await api.atualizarAve(ave.id, ave); } catch { apiOk = false; }
  const locais = ler('aves_customizadas');
  const jaExiste = locais.some((a) => mesmo(a.id, ave.id));
  const novos = jaExiste ? locais.map((a) => (mesmo(a.id, ave.id) ? ave : a)) : [ave, ...locais];
  return { api: apiOk, local: gravar('aves_customizadas', novos) };
}

// Só remove localmente se a API confirmar; em caso de falha o erro sobe para a tela.
export async function apagarAve(id) {
  await api.excluirAve(id);
  gravar('aves_excluidas', [...ler('aves_excluidas'), id]);
  gravar('aves_customizadas', ler('aves_customizadas').filter((a) => !mesmo(a.id, id)));
}
