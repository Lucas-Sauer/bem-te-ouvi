// TELA 3: ficha do registro escolhido (/detalhes/:id) com player quando há áudio.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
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
  const [atual, setAtual] = useState(0);
  const [duracao, setDuracao] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const { notificar } = useToast();

  useEffect(() => {
    const audio = new Audio(url);
    audio.preload = 'metadata';
    setAtual(0); setDuracao(0); setTocando(false); setCarregando(true);
    const eventos = {
      loadedmetadata: () => { setDuracao(Number.isFinite(audio.duration) ? audio.duration : 0); setCarregando(false); },
      timeupdate: () => setAtual(audio.currentTime),
      ended: () => { setTocando(false); setAtual(0); audio.currentTime = 0; },
      error: () => setCarregando(false)
    };
    Object.entries(eventos).forEach(([nome, fn]) => audio.addEventListener(nome, fn));
    audioRef.current = audio;
    return () => {
      audio.pause();
      Object.entries(eventos).forEach(([nome, fn]) => audio.removeEventListener(nome, fn));
    };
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

  function buscar(evento) {
    const tempo = Number(evento.target.value);
    audioRef.current.currentTime = tempo;
    setAtual(tempo);
  }

  const progresso = duracao ? (atual / duracao) * 100 : 0;

  return (
    <section className="bg-neutral-900 text-white p-5 rounded-3xl space-y-3" aria-label="Gravação deste registro">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Gravação deste registro</h2>
        <span className="text-xs text-neutral-300">{carregando ? 'Carregando áudio...' : !duracao ? 'Duração indisponível' : null}</span>
      </div>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={alternar}
          className="w-12 h-12 shrink-0 rounded-full bg-primary-600 hover:bg-primary-500 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          aria-label={tocando ? 'Pausar áudio' : 'Reproduzir áudio'}
        >
          <Icone nome={tocando ? 'pausa' : 'play'} className="w-5 h-5" />
        </button>
        <span className="text-sm tabular-nums w-11 text-right" aria-hidden="true">{formatarTempo(atual)}</span>
        <input
          type="range"
          min="0"
          max={duracao || 0}
          step="0.1"
          value={Math.min(atual, duracao || 0)}
          onChange={buscar}
          disabled={!duracao}
          className="player-barra flex-1"
          style={{ '--progresso': `${progresso}%` }}
          aria-label="Andamento do áudio"
          aria-valuetext={`${formatarTempo(atual)} de ${formatarTempo(duracao)}`}
        />
        <span className="text-sm tabular-nums w-11" aria-hidden="true">{formatarTempo(duracao)}</span>
      </div>
    </section>
  );
}

// 75.4 -> "1:15"
function formatarTempo(segundos) {
  if (!Number.isFinite(segundos) || segundos < 0) return '0:00';
  const s = Math.floor(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Troca de registro sem voltar à lista: seletor + botões anterior/próximo
function NavegacaoRegistros({ lista, atual }) {
  const navegar = useNavigate();
  const indice = lista.findIndex((a) => String(a.id) === String(atual.id));
  const anterior = lista[indice - 1];
  const proximo = lista[indice + 1];
  const ir = (ave) => navegar(`/detalhes/${encodeURIComponent(ave.id)}`);

  return (
    <nav className="flex flex-col sm:flex-row sm:items-end gap-3 bg-neutral-50 border border-neutral-200 rounded-2xl p-4" aria-label="Trocar de registro">
      <div className="flex-1">
        <label htmlFor="seletor-registro" className="rotulo">Ver outro registro</label>
        <select
          id="seletor-registro"
          className="campo"
          value={String(atual.id)}
          onChange={(e) => ir(lista.find((a) => String(a.id) === e.target.value))}
        >
          {lista.map((a) => (
            <option key={a.id} value={String(a.id)}>{a.nome} ({formatarData(a.data)})</option>
          ))}
        </select>
      </div>
      <div className="flex items-center justify-between sm:justify-start gap-2">
        <button type="button" className="btn-contorno !py-2 !px-3 sm:!px-5" onClick={() => ir(anterior)} disabled={!anterior} aria-label="Registro anterior">
          <Icone nome="voltar" />Anterior
        </button>
        <span className="text-sm text-neutral-600 whitespace-nowrap" aria-live="polite">{indice + 1} de {lista.length}</span>
        <button type="button" className="btn-contorno !py-2 !px-3 sm:!px-5" onClick={() => ir(proximo)} disabled={!proximo} aria-label="Próximo registro">
          Próximo<Icone nome="avancar" />
        </button>
      </div>
    </nav>
  );
}

export default function Detalhes() {
  const { id } = useParams();
  const { aves, carregando, offline, recarregar } = useAves();

  if (carregando) return <Spinner texto="Carregando ficha..." />;

  // Mesma ordem da lista principal (mais recentes primeiro)
  const lista = ordenarAves(aves, 'recentes');
  // Sem id na rota (menu "Detalhes"), mostra o registro mais recente
  const ave = id ? lista.find((a) => String(a.id) === id) : lista[0];

  return (
    <article className="max-w-4xl mx-auto bg-neutral-100 p-6 sm:p-8 rounded-3xl border border-neutral-200 space-y-6" aria-labelledby="titulo-especie">
      {offline && <BannerErro mensagem="Sem comunicação com o servidor. Mostrando dados salvos neste computador." aoTentarNovamente={recarregar} />}

      {ave && lista.length > 1 && <NavegacaoRegistros lista={lista} atual={ave} />}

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
