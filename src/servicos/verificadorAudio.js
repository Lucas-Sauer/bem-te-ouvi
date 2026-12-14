// SERVIÇO: confirma que o link realmente carrega como áudio antes de salvar o registro.
const TIMEOUT_MS = 8000;

export function verificarAudio(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    let finalizado = false;

    function finalizar(ok) {
      if (finalizado) return;
      finalizado = true;
      clearTimeout(limite);
      audio.removeAttribute('src');
      audio.load();
      resolve(ok);
    }

    const limite = setTimeout(() => finalizar(false), TIMEOUT_MS);
    audio.preload = 'metadata';
    audio.addEventListener('loadedmetadata', () => finalizar(true));
    audio.addEventListener('error', () => finalizar(false));
    audio.src = url;
  });
}
