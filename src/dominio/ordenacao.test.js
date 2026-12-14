import { describe, it, expect } from 'vitest';
import { ordenarAves } from './ordenacao.js';

const aves = [
  { id: 1, nome: 'Tucano', data: '2026-11-04' },
  { id: 2, nome: 'Águia', data: '2026-11-05' },
  { id: 3, nome: 'Bem-te-vi', data: '2026-11-05' }
];

describe('ordenação da lista de aves', () => {
  it('mais recentes primeiro, desempatando pelo cadastro mais novo', () => {
    expect(ordenarAves(aves, 'recentes').map((a) => a.id)).toEqual([3, 2, 1]);
  });

  it('mais antigas primeiro', () => {
    expect(ordenarAves(aves, 'antigos').map((a) => a.id)).toEqual([1, 2, 3]);
  });

  it('nome em ordem alfabética, ignorando acentos', () => {
    expect(ordenarAves(aves, 'nome').map((a) => a.nome)).toEqual(['Águia', 'Bem-te-vi', 'Tucano']);
  });

  it('não altera a lista original', () => {
    const copia = [...aves];
    ordenarAves(aves, 'nome');
    expect(aves).toEqual(copia);
  });
});
