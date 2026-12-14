// Critérios de ordenação da lista (função pura: não altera o array original).
export const CRITERIOS = [
  { valor: 'recentes', rotulo: 'Mais recentes' },
  { valor: 'antigos', rotulo: 'Mais antigos' },
  { valor: 'nome', rotulo: 'Nome (A-Z)' }
];

const comparar = (a, b) => String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' });

export function ordenarAves(lista, criterio = 'recentes') {
  const copia = [...lista];
  if (criterio === 'nome') return copia.sort((a, b) => comparar(a.nome, b.nome));
  if (criterio === 'antigos') return copia.sort((a, b) => comparar(a.data || '', b.data || '') || comparar(a.id, b.id));
  return copia.sort((a, b) => comparar(b.data || '', a.data || '') || comparar(b.id, a.id));
}
