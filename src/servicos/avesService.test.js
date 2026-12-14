import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as api from './api.js';
import { obterAves, salvarAve, atualizarAve, apagarAve } from './avesService.js';

vi.mock('./api.js', () => ({
  listarAves: vi.fn(),
  cadastrarAve: vi.fn(),
  atualizarAve: vi.fn(),
  excluirAve: vi.fn()
}));

const DA_API = [
  { id: 1, nome: 'Bem-te-vi', bioma: 'Mata Atlântica', data: '2026-11-05', nota: 'Topo da árvore.' },
  { id: 2, nome: 'Tucano-toco', bioma: 'Amazônia', data: '2026-11-04', nota: 'Ao entardecer.' }
];
const FALHA = new Error('Sem comunicação com o servidor');

let memoria;
beforeEach(() => {
  memoria = new Map();
  vi.stubGlobal('localStorage', {
    getItem: (chave) => (memoria.has(chave) ? memoria.get(chave) : null),
    setItem: (chave, valor) => memoria.set(chave, valor)
  });
  vi.resetAllMocks();
});

describe('leitura dos registros (GET)', () => {
  it('com a API no ar, devolve os registros e guarda uma cópia no cache', async () => {
    api.listarAves.mockResolvedValue(DA_API);
    const resultado = await obterAves();
    expect(resultado.offline).toBe(false);
    expect(resultado.aves).toHaveLength(2);
    expect(JSON.parse(memoria.get('aves_cache'))).toHaveLength(2);
  });

  it('com a API fora do ar, usa o último cache e marca como offline', async () => {
    api.listarAves.mockResolvedValueOnce(DA_API);
    await obterAves();
    api.listarAves.mockRejectedValue(FALHA);
    const resultado = await obterAves();
    expect(resultado.offline).toBe(true);
    expect(resultado.aves.map((a) => a.id)).toEqual([1, 2]);
  });

  it('sem API e sem cache, mostra os dados de exemplo para o app continuar utilizável', async () => {
    api.listarAves.mockRejectedValue(FALHA);
    const resultado = await obterAves();
    expect(resultado.offline).toBe(true);
    expect(resultado.aves.length).toBeGreaterThan(0);
  });

  it('esconde registros apagados e não duplica ids', async () => {
    api.listarAves.mockResolvedValue(DA_API);
    memoria.set('aves_excluidas', JSON.stringify([2]));
    memoria.set('aves_customizadas', JSON.stringify([{ id: 1, nome: 'Duplicado', bioma: 'Cerrado', data: '2026-11-06', nota: 'Local.' }]));
    const { aves } = await obterAves();
    expect(aves.map((a) => a.id)).toEqual([1]);
    expect(aves[0].nome).toBe('Duplicado'); // o registro local tem prioridade
  });
});

describe('cadastro (POST) e edição (PUT)', () => {
  it('com a API fora do ar, salva no computador e avisa que o servidor falhou', async () => {
    api.cadastrarAve.mockRejectedValue(FALHA);
    const resultado = await salvarAve({ id: 10, nome: 'Sabiá' });
    expect(resultado).toEqual({ api: false, local: true });
    expect(JSON.parse(memoria.get('aves_customizadas'))[0].id).toBe(10);
  });

  it('avisa quando o armazenamento local está cheio', async () => {
    api.cadastrarAve.mockResolvedValue({});
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => { throw new Error('cota excedida'); }
    });
    const resultado = await salvarAve({ id: 11, nome: 'Tuiuiú' });
    expect(resultado).toEqual({ api: true, local: false });
  });

  it('a versão editada passa a valer sobre a original da API', async () => {
    api.listarAves.mockResolvedValue(DA_API);
    api.atualizarAve.mockRejectedValue(FALHA);
    const resultado = await atualizarAve({ ...DA_API[0], nome: 'Bem-te-vi editado' });
    expect(resultado.api).toBe(false);
    const { aves } = await obterAves();
    expect(aves.find((a) => a.id === 1).nome).toBe('Bem-te-vi editado');
  });
});

describe('exclusão (DELETE)', () => {
  it('com a API confirmando, registra a exclusão', async () => {
    api.excluirAve.mockResolvedValue({});
    const resultado = await apagarAve(1);
    expect(resultado).toEqual({ api: true, pendente: false });
    expect(JSON.parse(memoria.get('aves_excluidas'))).toEqual([1]);
  });

  it('sem comunicação, apaga no computador e guarda a exclusão como pendente', async () => {
    api.excluirAve.mockRejectedValue(FALHA); // erro sem status = sem comunicação
    const resultado = await apagarAve(1);
    expect(resultado).toEqual({ api: false, pendente: true });
    expect(JSON.parse(memoria.get('aves_excluidas'))).toEqual([1]);
    expect(JSON.parse(memoria.get('aves_exclusoes_pendentes'))).toEqual([1]);
  });

  it('se o servidor recusar (HTTP 400), não apaga nada', async () => {
    api.excluirAve.mockRejectedValue(Object.assign(new Error('HTTP 400'), { status: 400 }));
    await expect(apagarAve(1)).rejects.toThrow();
    expect(memoria.has('aves_excluidas')).toBe(false);
    expect(memoria.has('aves_exclusoes_pendentes')).toBe(false);
  });

  it('quando a conexão volta, envia as exclusões pendentes e limpa a fila', async () => {
    api.excluirAve.mockRejectedValueOnce(FALHA);
    await apagarAve(2);
    api.listarAves.mockResolvedValue(DA_API);
    api.excluirAve.mockResolvedValue({});
    const { aves } = await obterAves();
    expect(api.excluirAve).toHaveBeenLastCalledWith(2);
    expect(JSON.parse(memoria.get('aves_exclusoes_pendentes'))).toEqual([]);
    expect(aves.map((a) => a.id)).toEqual([1]);
  });

  it('se o reenvio falhar de novo, a exclusão continua na fila', async () => {
    memoria.set('aves_exclusoes_pendentes', JSON.stringify([2]));
    api.listarAves.mockResolvedValue(DA_API);
    api.excluirAve.mockRejectedValue(FALHA);
    await obterAves();
    expect(JSON.parse(memoria.get('aves_exclusoes_pendentes'))).toEqual([2]);
  });
});
