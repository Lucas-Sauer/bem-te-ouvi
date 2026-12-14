import { describe, it, expect } from 'vitest';
import { calcularResumo } from './resumo.js';

describe('resumo da coleção', () => {
  it('conta registros com áudio, com foto e biomas diferentes', () => {
    const resumo = calcularResumo([
      { bioma: 'Cerrado', audio: 'https://s.com/a.mp3' },
      { bioma: 'Cerrado', imagem: 'data:image/jpeg;base64,AAA' },
      { bioma: 'Pampa' }
    ]);
    expect(resumo).toEqual({ total: 3, comAudio: 1, comFoto: 1, biomas: 2, totalBiomas: 6 });
  });

  it('lista vazia não quebra', () => {
    expect(calcularResumo([]).total).toBe(0);
  });
});
