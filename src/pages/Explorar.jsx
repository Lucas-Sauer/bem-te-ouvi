// TELA 1: listagem, busca, filtro, ordenação, exportação CSV e exclusão com confirmação.
import { useMemo, useState } from 'react';
import Campo from '../components/Campo.jsx';
import CardAve from '../components/CardAve.jsx';
import Icone from '../components/Icone.jsx';
import ResumoColecao from '../components/ResumoColecao.jsx';
import Spinner from '../components/Spinner.jsx';
import BannerErro from '../components/BannerErro.jsx';
import ModalConfirmacao from '../components/ModalConfirmacao.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAves } from '../hooks/useAves.js';
import { apagarAve } from '../servicos/avesService.js';
import { exportarCsv } from '../servicos/exportacao.js';
import { BIOMAS } from '../dominio/biomas.js';
import { CRITERIOS, ordenarAves } from '../dominio/ordenacao.js';

export default function Explorar() {
  const { aves, setAves, carregando, offline, recarregar } = useAves();
  const { notificar } = useToast();
  const [busca, setBusca] = useState('');
  const [bioma, setBioma] = useState('');
  const [ordem, setOrdem] = useState('recentes');
  const [alvo, setAlvo] = useState(null);
  const [apagando, setApagando] = useState(false);
  const [exportando, setExportando] = useState(false);

  const filtradas = useMemo(() => {
    const termo = busca.toLowerCase().trim();
    const lista = aves.filter((a) =>
      (!bioma || a.bioma === bioma) &&
      (a.nome.toLowerCase().includes(termo) || a.bioma.toLowerCase().includes(termo)));
    return ordenarAves(lista, ordem);
  }, [aves, busca, bioma, ordem]);

  async function confirmarExclusao() {
    setApagando(true);
    try {
      const resultado = await apagarAve(alvo.id);
      setAves((lista) => lista.filter((a) => String(a.id) !== String(alvo.id)));
      if (resultado.pendente) notificar('Registro apagado neste computador. A exclusão será enviada ao servidor quando a conexão voltar.', 'aviso');
      else notificar('Registro apagado com sucesso.');
    } catch {
      notificar('O servidor recusou a exclusão. Tente novamente mais tarde.', 'erro');
    } finally {
      setApagando(false);
      setAlvo(null);
    }
  }

  async function exportar() {
    setExportando(true);
    try {
      const resultado = await exportarCsv(filtradas);
      if (resultado.ok) notificar(`Arquivo salvo em ${resultado.caminho}`);
      else if (!resultado.cancelado) notificar('Não foi possível salvar o arquivo CSV.', 'erro');
    } catch {
      notificar('Não foi possível salvar o arquivo CSV.', 'erro');
    } finally {
      setExportando(false);
    }
  }

  return (
    <>
      <section className="mb-8 bg-neutral-100 p-6 rounded-3xl border border-neutral-200" aria-labelledby="titulo-explorar">
        <h1 id="titulo-explorar" className="text-xl font-bold mb-2 text-primary-950">Explorar vocalizações e espécies</h1>
        <p className="text-neutral-600 text-sm mb-5">Veja os registros de aves, filtre por bioma e abra a ficha de cada observação.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Campo id="busca" rotulo="Pesquisar por nome ou bioma" icone="busca" type="search" placeholder="Ex: Bem-te-vi, Amazônia" autoComplete="off" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
          <div className="sm:w-52">
            <Campo id="filtro-bioma" rotulo="Filtrar por bioma" como="select" value={bioma} onChange={(e) => setBioma(e.target.value)}>
              <option value="">Todos os biomas</option>
              {BIOMAS.map((b) => <option key={b} value={b}>{b}</option>)}
            </Campo>
          </div>
          <div className="sm:w-48">
            <Campo id="ordenacao" rotulo="Ordenar por" como="select" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
              {CRITERIOS.map((c) => <option key={c.valor} value={c.valor}>{c.rotulo}</option>)}
            </Campo>
          </div>
        </div>
      </section>

      {!carregando && aves.length > 0 && <ResumoColecao aves={aves} />}

      <section aria-labelledby="lista-aves-titulo">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
          <div>
            <h2 id="lista-aves-titulo" className="text-lg font-bold text-primary-950">Registros de aves</h2>
            <p className="text-sm text-neutral-600" aria-live="polite">{carregando ? '' : `${filtradas.length} registro(s)`}</p>
          </div>
          <button type="button" className="btn-contorno !py-2" onClick={exportar} disabled={carregando || exportando || filtradas.length === 0}>
            <Icone nome={exportando ? 'atualizar' : 'baixar'} className={exportando ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
            {exportando ? 'Exportando...' : 'Exportar CSV'}
          </button>
        </div>

        {offline && !carregando && (
          <div className="mb-4">
            <BannerErro mensagem="Não foi possível falar com o servidor. Você está vendo os dados salvos neste computador." aoTentarNovamente={recarregar} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy={carregando}>
          {carregando && <Spinner texto="Carregando registros..." />}
          {!carregando && filtradas.length === 0 && (
            <p className="col-span-full text-center text-neutral-600 py-8">Nenhum registro encontrado. Tente outro termo ou cadastre uma observação.</p>
          )}
          {!carregando && filtradas.map((ave) => <CardAve key={ave.id} ave={ave} aoApagar={() => setAlvo(ave)} />)}
        </div>
      </section>

      <ModalConfirmacao
        aberto={Boolean(alvo)}
        titulo="Apagar registro?"
        mensagem={alvo ? `O registro de "${alvo.nome}" será removido. Essa ação não pode ser desfeita.` : ''}
        textoConfirmar="Apagar"
        processando={apagando}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setAlvo(null)}
      />
    </>
  );
}
