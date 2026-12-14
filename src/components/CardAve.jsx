import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import { formatarData } from '../dominio/formatacao.js';

function Indicador({ icone, texto, classe }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-1 ${classe}`}>
      <Icone nome={icone} className="w-3.5 h-3.5 shrink-0" />
      <span className="truncate">{texto}</span>
    </span>
  );
}

export default function CardAve({ ave, aoApagar }) {
  const destino = `/detalhes/${encodeURIComponent(ave.id)}`;

  return (
    // Estrutura fixa: todos os cards têm a mesma altura, com ou sem foto, áudio ou local
    <article className="h-full bg-neutral-100 border border-neutral-200 hover:border-primary-300 transition-colors rounded-3xl p-5 flex flex-col">
      <div className="h-48 bg-neutral-200 rounded-2xl mb-4 overflow-hidden flex items-center justify-center shrink-0">
        {ave.imagem ? (
          <img src={ave.imagem} alt={`Foto de ${ave.nome}`} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 text-neutral-500 text-xs font-semibold">
            <Icone nome="imagem" className="w-8 h-8" />
            Sem foto
          </span>
        )}
      </div>

      <div className="flex justify-between items-start gap-3 mb-2">
        <h3 className="text-lg font-bold text-primary-900 leading-snug min-w-0 truncate" title={ave.nome}>
          <Link to={destino} className="hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">{ave.nome}</Link>
        </h3>
        <span className="text-xs bg-tertiary-200 text-tertiary-900 font-semibold px-3 py-1 rounded-full whitespace-nowrap shrink-0">{ave.bioma}</span>
      </div>
      <p className="text-sm text-neutral-700 leading-5 h-10 line-clamp-2 mb-3" title={ave.nota}>{ave.nota}</p>
      <div className="flex gap-2 h-7 mb-4 min-w-0 overflow-hidden">
        {ave.audio && <Indicador icone="audio" texto="Áudio" classe="bg-primary-100 text-primary-900 shrink-0" />}
        {ave.local && <Indicador icone="local" texto={ave.local} classe="bg-neutral-200 text-neutral-800 min-w-0" />}
      </div>

      <div className="mt-auto pt-4 border-t border-neutral-200 flex justify-between items-center gap-3">
        <span className="flex items-center gap-1.5 text-xs text-neutral-700"><Icone nome="calendario" />{formatarData(ave.data)}</span>
        <div className="flex items-center gap-2">
          <Link to={destino} aria-label={`Ver ficha de ${ave.nome}`} title="Ver ficha" className="btn-icone bg-primary-800 hover:bg-primary-900 focus-visible:ring-primary-600">
            <Icone nome="info" className="w-4 h-4" />
          </Link>
          <Link to={`/editar/${encodeURIComponent(ave.id)}`} aria-label={`Editar registro de ${ave.nome}`} title="Editar" className="btn-icone bg-secondary-600 hover:bg-secondary-700 focus-visible:ring-secondary-600">
            <Icone nome="editar" className="w-4 h-4" />
          </Link>
          <button type="button" onClick={aoApagar} aria-label={`Apagar registro de ${ave.nome}`} title="Apagar" className="btn-icone bg-erro-600 hover:bg-erro-700 focus-visible:ring-erro-600">
            <Icone nome="lixeira" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
