// REGRAS DE VALIDAÇÃO: funções puras. Cada regra devolve a mensagem de erro ('' = válido).
export function hojeISO(agora = new Date()) {
  return new Date(agora - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// Link direto de arquivo de áudio (aceita parâmetros depois da extensão, ex.: ?dl=1)
const AUDIO_VALIDO = /^https?:\/\/\S+\.(mp3|ogg|wav|m4a|aac|flac)(\?\S*)?$/i;

export const CAMPOS = ['nome', 'bioma', 'data', 'local', 'nota', 'audio'];

export const REGRAS = {
  nome: (v) =>
    !v ? 'Informe o nome da ave.'
    : v.length < 2 ? 'O nome deve ter pelo menos 2 caracteres.'
    : v.length > 100 ? 'O nome deve ter no máximo 100 caracteres.' : '',
  bioma: (v) => (v ? '' : 'Selecione um bioma.'),
  data: (v) =>
    !v ? 'Informe a data da observação.'
    : v > hojeISO() ? 'A data não pode ser futura.' : '',
  local: (v) =>
    !v ? 'Informe o município ou a localidade.'
    : v.length < 2 ? 'O local deve ter pelo menos 2 caracteres.' : '',
  nota: (v) =>
    !v ? 'Escreva as notas de campo.'
    : v.length < 5 ? 'As notas devem ter pelo menos 5 caracteres.'
    : v.length > 1000 ? 'As notas devem ter no máximo 1000 caracteres.' : '',
  audio: (v) =>
    !v || AUDIO_VALIDO.test(v)
      ? ''
      : 'Use o link direto de um arquivo de áudio (termina em .mp3, .ogg, .wav, .m4a, .aac ou .flac).'
};

export const IMAGEM_TIPOS = ['image/jpeg', 'image/png', 'image/webp'];
export const IMAGEM_MAX_BYTES = 5 * 1024 * 1024;

// Recebe { type, size } (um File serve) e devolve a mensagem de erro ('' = válido)
export function validarArquivoImagem(arquivo) {
  if (!arquivo) return '';
  if (!IMAGEM_TIPOS.includes(arquivo.type)) return 'Use uma imagem JPG, PNG ou WebP.';
  if (arquivo.size > IMAGEM_MAX_BYTES) return 'A imagem deve ter no máximo 5 MB.';
  return '';
}

export const validarCampo = (campo, valor) => REGRAS[campo]((valor ?? '').trim());

// Devolve { campo: mensagem } só para os campos inválidos
export function validarFormulario(dados) {
  const erros = {};
  CAMPOS.forEach((campo) => {
    const mensagem = validarCampo(campo, dados[campo]);
    if (mensagem) erros[campo] = mensagem;
  });
  return erros;
}
