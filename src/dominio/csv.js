// Geração do arquivo CSV (separador ";" e BOM para abrir corretamente no Excel em português).
import { formatarData } from './formatacao.js';

const CABECALHO = ['Nome', 'Bioma', 'Data', 'Local', 'Notas', 'Possui áudio', 'Link do áudio', 'Possui foto'];

function celula(valor) {
  let texto = String(valor ?? '');
  // Evita que o Excel execute como fórmula um texto digitado pelo usuário
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function gerarCsv(aves) {
  const linhas = [
    CABECALHO,
    ...aves.map((a) => [
      a.nome, a.bioma, formatarData(a.data), a.local, a.nota,
      a.audio ? 'Sim' : 'Não', a.audio, a.imagem ? 'Sim' : 'Não'
    ])
  ];
  return '\uFEFF' + linhas.map((l) => l.map(celula).join(';')).join('\r\n') + '\r\n';
}
