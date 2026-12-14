import Icone from './Icone.jsx';

export default function Spinner({ texto = 'Carregando...' }) {
  return (
    <div role="status" className="col-span-full flex items-center justify-center gap-2 py-8 text-neutral-600">
      <Icone nome="atualizar" className="w-5 h-5 animate-spin" />
      <span>{texto}</span>
    </div>
  );
}
