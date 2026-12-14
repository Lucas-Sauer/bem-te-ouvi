// SERVIÇO: reduz a foto escolhida (lado máx. 800 px, JPEG) para caber no armazenamento local.
const LADO_MAX = 800;
const QUALIDADE = 0.8;

export async function prepararImagem(arquivo) {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO_MAX / Math.max(bitmap.width, bitmap.height));
  const largura = Math.round(bitmap.width * escala);
  const altura = Math.round(bitmap.height * escala);

  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // PNG com fundo transparente vira fundo branco
  ctx.fillRect(0, 0, largura, altura);
  ctx.drawImage(bitmap, 0, 0, largura, altura);
  bitmap.close?.();

  return canvas.toDataURL('image/jpeg', QUALIDADE);
}
