// ADAPTADOR: único lugar que conhece o localStorage.
export function ler(chave, padrao = []) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch {
    return padrao;
  }
}

export function gravar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.error('Não foi possível gravar no armazenamento local:', erro);
    return false; // por exemplo, espaço esgotado
  }
}
