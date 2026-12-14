// TELA 3: ficha do registro escolhido (/detalhes/:id) com player quando há áudio.
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icone from '../components/Icone.jsx';
import Spinner from '../components/Spinner.jsx';
import BannerErro from '../components/BannerErro.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAves } from '../hooks/useAves.js';
import { formatarData } from '../dominio/formatacao.js';
import { ordenarAves } from '../dominio/ordenacao.js';

function Item({ rotulo, valor }) {
  return (
    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200">
      <dt className="text-xs font-semibold text-neutral-600">{rotulo}</dt>
      <dd className="text-base font-semibold text-neutral-800 mt-1">{valor}</dd>
    </div>
  );
}

function PlayerAudio({ url }) {
  const audioRef = useRef(null);
  const [tocando, setTocando] = useState(false);
  const { notificar } = useToast();

  useEffect(() => {
    const audio = new Audio(url);
    const aoTerminar = () => setTocando(false);
    audio.addEventListener('ended', aoTerminar);
    audioRef.current = audio;
    return () => { audio.pause(); audio.removeEventListener('ended', aoTerminar); };
  }, [url]);

  async function alternar() {
    const audio = audioRef.current;
    if (audio.paused) {
      try { await audio.play(); setTocando(true); }
      catch { notificar('Não foi possível reproduzir este áudio.', 'erro'); }
    } else {
      audio.pause();
      setTocando(false);
    }
  }

  return (
    <section className="bg-neutral-900 text-white p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-3" aria-label="Gravação deste registro">
      <h2 className="text-sm font-semibold">Gravação deste registro</h2>
      <button type="button" onClick={alternar} className="btn bg-primary-600 hover:bg-primary-500 text-white">
        <Icone nome={tocando ? 'pausa' : 'play'} />
        {tocando ? 'Pausar' : 'Reproduzir áudio'}
      </button>
    </section>
  );
}

export default function Detalhes() {
  const { id } = useParams();
  const { aves, carregando, offline, recarregar } = useAves();

  if (carregando) return <Spinner texto="Carregando ficha..." />;

  // Sem id na rota (menu "Detalhes"), mostra o registro mais recente
  const ave = id ? aves.find((a) => String(a.id) === id) : ordenarAves(aves, 'recentes')[0];

  return (
    <article className="max-w-4xl mx-auto bg-neutral-100 p-6 sm:p-8 rounded-3xl border border-neutral-200 space-y-6" aria-labelledby="titulo-especie">
      {offline && <BannerErro mensagem="Sem comunicação com o servidor. Mostrando dados salvos neste computador." aoTentarNovamente={recarregar} />}

      {!ave ? (
        <>
          <h1 id="titulo-especie" className="text-2xl font-bold text-primary-950">Registro não encontrado</h1>
          <p className="text-neutral-600">Esse registro pode ter sido apagado. Volte à lista e escolha outro.</p>
          <Link to="/" className="btn-primario">Voltar à lista</Link>
        </>
      ) : (
        <>
          <header className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-neutral-200 pb-4">
            <h1 id="titulo-especie" className="text-3xl font-bold text-primary-950">{ave.nome}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link to="/" className="text-primary-800 hover:text-primary-950 flex items-center gap-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600">
                <Icone nome="voltar" />Voltar à lista
              </Link>
              <Link to={`/editar/${encodeURIComponent(ave.id)}`} className="btn-secundario !py-2">
                <Icone nome="editar" />Editar
              </Link>
            </div>
          </header>

          {ave.imagem && (
            <div className="bg-neutral-100 rounded-3xl border border-neutral-200 flex justify-center overflow-hidden">
              <img src={ave.imagem} alt={`Foto de ${ave.nome}`} className="max-w-full max-h-[32rem] object-contain" />
            </div>
          )}

          {ave.audio
            ? <PlayerAudio url={ave.audio} />
            : <p className="text-sm text-neutral-600 bg-neutral-50 border border-neutral-200 rounded-lg p-4">Este registro não tem gravação de áudio.</p>}

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Item rotulo="Bioma" valor={ave.bioma} />
            <Item rotulo="Data da observação" valor={formatarData(ave.data)} />
            {ave.local && <Item rotulo="Local" valor={ave.local} />}
          </dl>

          <section className="border-t border-neutral-200 pt-5">
            <h2 className="text-lg font-bold text-neutral-800 mb-2">Notas de campo</h2>
            <p className="text-sm text-neutral-700 leading-relaxed">{ave.nota}</p>
          </section>
        </>
      )}
    </article>
  );
}
