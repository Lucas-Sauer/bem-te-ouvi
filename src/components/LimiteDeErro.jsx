import { Component } from 'react';

// Evita a tela em branco: se algum componente quebrar, mostra uma mensagem e permite recarregar.
export default class LimiteDeErro extends Component {
  state = { erro: null };

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro, info) {
    console.error('Erro na interface:', erro, info);
  }

  render() {
    if (!this.state.erro) return this.props.children;

    return (
      <div role="alert" className="min-h-screen flex items-center justify-center p-6 bg-neutral-50">
        <div className="max-w-md bg-neutral-100 border border-neutral-200 rounded-3xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-primary-950">Algo deu errado</h1>
          <p className="text-sm text-neutral-600">
            Ocorreu um problema inesperado. Seus registros salvos não foram apagados. Recarregue o aplicativo para continuar.
          </p>
          <button type="button" className="btn-primario" onClick={() => window.location.reload()}>
            Recarregar aplicativo
          </button>
        </div>
      </div>
    );
  }
}
