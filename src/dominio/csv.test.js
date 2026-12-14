import { describe, it, expect } from 'vitest';
import { gerarCsv } from './csv.js';

describe('exportação para CSV', () => {
  it('começa com BOM e cabeçalho, e formata a data', () => {
    const csv = gerarCsv([{ nome: 'Bem-te-vi', bioma: 'Cerrado', data: '2026-11-05', nota: 'ok' }]);
    const [cabecalho, linha] = csv.replace('\uFEFF', '').split('\r\n');
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(cabecalho.startsWith('Nome;Bioma;Data')).toBe(true);
    expect(linha.startsWith('Bem-te-vi;Cerrado;05/11/2026')).toBe(true);
  });

  it('protege ponto e vírgula, aspas e quebras de linha', () => {
    const csv = gerarCsv([{ nome: 'A;B', bioma: 'x', data: '2026-01-01', nota: 'disse "oi"\nfim' }]);
    expect(csv).toContain('"A;B"');
    expect(csv).toContain('"disse ""oi""\nfim"');
  });

  it('neutraliza textos que parecem fórmulas', () => {
    const csv = gerarCsv([{ nome: '=1+1', bioma: 'x', data: '2026-01-01', nota: 'ok' }]);
    expect(csv).toContain("'=1+1");
  });

  it('indica se há áudio e foto sem exportar a imagem', () => {
    const csv = gerarCsv([{ nome: 'A', bioma: 'x', data: '2026-01-01', nota: 'ok', audio: 'https://s.com/a.mp3', imagem: 'data:image/jpeg;base64,AAA' }]);
    expect(csv).toContain(';Sim;https://s.com/a.mp3;Sim');
    expect(csv).not.toContain('base64');
  });
});
