import { BIOMAS } from './biomas.js';

// Números para as barras de progresso da tela Explorar
export function calcularResumo(aves) {
  return {
    total: aves.length,
    comAudio: aves.filter((a) => a.audio).length,
    comFoto: aves.filter((a) => a.imagem).length,
    biomas: new Set(aves.map((a) => a.bioma).filter((b) => BIOMAS.includes(b))).size,
    totalBiomas: BIOMAS.length
  };
}
