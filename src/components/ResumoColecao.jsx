import { calcularResumo } from '../dominio/resumo.js';

function Barra({ rotulo, valor, total, cor }) {
  const porcentagem = total ? Math.round((valor / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-semibold text-neutral-800">{rotulo}</span>
        <span className="text-neutral-700">{valor} de {total}</span>
      </div>
      <div role="progressbar" aria-label={rotulo} aria-valuemin={0} aria-valuemax={total} aria-valuenow={valor} className="h-2 rounded-full bg-neutral-200 overflow-hidden">
        <div className={`h-full rounded-full ${cor}`} style={{ width: `${porcentagem}%` }} />
      </div>
    </div>
  );
}

// Barras de progresso da guia de estilo: primary, secondary e tertiary
export default function ResumoColecao({ aves }) {
  const r = calcularResumo(aves);
  return (
    <section className="mb-8 bg-neutral-100 border border-neutral-200 p-6 rounded-3xl" aria-labelledby="titulo-resumo">
      <h2 id="titulo-resumo" className="text-lg font-bold text-primary-900 mb-4">Resumo da coleção</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Barra rotulo="Registros com áudio" valor={r.comAudio} total={r.total} cor="bg-primary-800" />
        <Barra rotulo="Registros com foto" valor={r.comFoto} total={r.total} cor="bg-secondary-600" />
        <Barra rotulo="Biomas representados" valor={r.biomas} total={r.totalBiomas} cor="bg-tertiary-700" />
      </div>
    </section>
  );
}
