import { describe, it, expect } from 'vitest';
import { validarCampo, validarFormulario, validarArquivoImagem, hojeISO } from './validacao.js';
import { formatarData } from './formatacao.js';

describe('validação do formulário de observação', () => {
  it('rejeita nome com 1 caractere e aceita com 2', () => {
    expect(validarCampo('nome', 'a')).toMatch(/pelo menos 2/);
    expect(validarCampo('nome', 'Bem-te-vi')).toBe('');
  });

  it('rejeita notas com menos de 5 caracteres', () => {
    expect(validarCampo('nota', 'oi')).toMatch(/pelo menos 5/);
    expect(validarCampo('nota', 'Canto ao amanhecer')).toBe('');
  });

  it('rejeita data futura e aceita data passada ou de hoje', () => {
    expect(validarCampo('data', '2999-01-01')).toMatch(/futura/);
    expect(validarCampo('data', '2000-01-01')).toBe('');
    expect(validarCampo('data', hojeISO())).toBe('');
  });

  it('aceita áudio vazio ou link direto de arquivo de áudio', () => {
    expect(validarCampo('audio', '')).toBe('');
    expect(validarCampo('audio', 'https://files.catbox.moe/iazoty.mp3')).toBe('');
    expect(validarCampo('audio', 'https://site.com/canto.MP3?dl=1')).toBe('');
  });

  it('rejeita áudio que não termina em formato válido', () => {
    expect(validarCampo('audio', 'arquivo.mp3')).toMatch(/arquivo de áudio/);
    expect(validarCampo('audio', 'https://site.com/pagina')).toMatch(/arquivo de áudio/);
    expect(validarCampo('audio', 'https://youtube.com/watch?v=abc')).toMatch(/arquivo de áudio/);
  });

  it('formulário vazio acusa os cinco campos obrigatórios', () => {
    const erros = validarFormulario({});
    expect(Object.keys(erros).sort()).toEqual(['bioma', 'data', 'local', 'nome', 'nota']);
  });

  it('formulário correto não tem erros', () => {
    const erros = validarFormulario({
      nome: 'Sabiá-laranja', bioma: 'Cerrado', data: '2026-11-02',
      local: 'Passo Fundo - RS', nota: 'Canto territorial', audio: ''
    });
    expect(erros).toEqual({});
  });
});

describe('validação da foto da ave', () => {
  it('aceita JPG, PNG e WebP até 5 MB, e a ausência de foto', () => {
    expect(validarArquivoImagem(null)).toBe('');
    expect(validarArquivoImagem({ type: 'image/png', size: 1000 })).toBe('');
    expect(validarArquivoImagem({ type: 'image/webp', size: 5 * 1024 * 1024 })).toBe('');
  });

  it('rejeita outros formatos e arquivos grandes demais', () => {
    expect(validarArquivoImagem({ type: 'application/pdf', size: 1000 })).toMatch(/JPG, PNG ou WebP/);
    expect(validarArquivoImagem({ type: 'image/jpeg', size: 6 * 1024 * 1024 })).toMatch(/5 MB/);
  });
});

describe('formatação', () => {
  it('converte data ISO para dd/mm/aaaa', () => {
    expect(formatarData('2026-11-05')).toBe('05/11/2026');
    expect(formatarData('')).toBe('');
  });
});
