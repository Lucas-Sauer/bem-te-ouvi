import { Link } from 'react-router-dom';
import Icone from './Icone.jsx';
import { formatarData } from '../dominio/formatacao.js';

function Indicador({ icone, texto, classe }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2.5 py-1 ${classe}`}>
      <Icone nome={icone} className="w-3.5 h-3.5" />
      {texto}
    </span>
  );
}

export default function CardAve({ ave, aoApagar }) {
  const destino = `/detalhes/${encodeURIComponent(ave.id)}`;

  return (
    <article className="bg-neutral-100 border border-neutral-200 hover:border-primary-300 transition-colors rounded-3xl p-5 flex flex-col justify-between">
      <div>
        {ave.imagem && (
          // object-contain mostra a foto inteira (sem cortar); as sobras ficam em cinza
          <div className="bg-neutral-200 rounded-2xl mb-4 overflow-hidden">
            <img src={ave.imagem} alt={`Foto de ${ave.nome}`} loading="lazy" className="w-full h-48 object-contain" />
          </div>
        )}
        <div className="flex justify-between items-start gap-3 mb-2">
          <h3 className="text-lg font-bold text-primary-900 leading-snug">
            <Link to={destino} className="hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">{ave.nome}</Link>
          </h3>
          <span className="text-xs bg-tertiary-200 text-tertiary-900 font-semibold px-3 py-1 rounded-full whitespace-nowrap">{ave.bioma}</span>
        </div>
        <p className="text-sm text-neutral-700 mb-3">{ave.nota}</p>
        {(ave.audio || ave.local) && (
          <div className="flex flex-wrap gap-2 mb-4">
            {ave.audio && <Indicador icone="audio" texto="Áudio" classe="bg-primary-100 text-primary-900" />}
            {ave.local && <Indicador icone="local" texto={ave.local} classe="bg-neutral-200 text-neutral-800" />}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-neutral-200 flex justify-between items-center gap-3">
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
