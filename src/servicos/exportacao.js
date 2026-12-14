// SERVIÇO: entrega o CSV ao usuário (janela "Salvar como" no Electron, download no navegador).
import { gerarCsv } from '../dominio/csv.js';
import { hojeISO } from '../dominio/validacao.js';

export async function exportarCsv(aves) {
  const conteudo = gerarCsv(aves);
  const nomeSugerido = `bem-te-ouvi-registros-${hojeISO()}.csv`;

  if (window.electronAPI?.salvarArquivo) {
    return window.electronAPI.salvarArquivo({ nomeSugerido, conteudo });
  }

  // Execução no navegador (npm run dev)
  const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nomeSugerido;
  link.click();
  URL.revokeObjectURL(url);
  return { ok: true, caminho: nomeSugerido };
}
