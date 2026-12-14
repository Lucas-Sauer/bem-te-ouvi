import Icone from './Icone.jsx';

// Aviso de falha de comunicação com opção de tentar novamente
export default function BannerErro({ mensagem, aoTentarNovamente }) {
  return (
    <div role="alert" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-secondary-50 border border-secondary-300 text-secondary-900 rounded-lg p-4 text-sm">
      <span className="flex items-center gap-2">
        <Icone nome="alerta" className="w-5 h-5 shrink-0" />
        {mensagem}
      </span>
      <button type="button" onClick={aoTentarNovamente} className="inline-flex items-center gap-2 px-3 py-2 bg-secondary-800 text-white rounded-lg font-semibold hover:bg-secondary-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-secondary-800 focus-visible:ring-offset-2">
        <Icone nome="atualizar" />
        Tentar novamente
      </button>
    </div>
  );
}
