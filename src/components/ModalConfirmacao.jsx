import { useEffect, useRef } from 'react';
import Icone from './Icone.jsx';

export default function ModalConfirmacao({ aberto, titulo, mensagem, textoConfirmar = 'Confirmar', processando = false, aoConfirmar, aoCancelar }) {
  const cancelarRef = useRef(null);
  const confirmarRef = useRef(null);
  const aoCancelarRef = useRef(aoCancelar);
  aoCancelarRef.current = aoCancelar;

  // Foco no modal ao abrir, Esc para fechar, Tab preso dentro e foco devolvido ao fechar
  useEffect(() => {
    if (!aberto) return undefined;
    const anterior = document.activeElement;
    cancelarRef.current?.focus();

    function aoTeclar(e) {
      if (e.key === 'Escape') aoCancelarRef.current();
      if (e.key === 'Tab') {
        e.preventDefault();
        const proximo = document.activeElement === cancelarRef.current ? confirmarRef.current : cancelarRef.current;
        proximo?.focus();
      }
    }
    document.addEventListener('keydown', aoTeclar);
    return () => {
      document.removeEventListener('keydown', aoTeclar);
      anterior?.focus();
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && aoCancelar()}>
      <div role="dialog" aria-modal="true" aria-labelledby="modal-titulo" className="bg-neutral-100 rounded-3xl max-w-sm w-full p-6">
        <h2 id="modal-titulo" className="text-lg font-bold text-neutral-900 mb-2">{titulo}</h2>
        <p className="text-sm text-neutral-600">{mensagem}</p>
        <div className="flex justify-end gap-3 mt-6">
          <button type="button" ref={cancelarRef} className="btn-secundario" onClick={aoCancelar} disabled={processando}>Cancelar</button>
          <button type="button" ref={confirmarRef} className="btn-perigo" onClick={aoConfirmar} disabled={processando}>
            <Icone nome={processando ? 'atualizar' : 'lixeira'} className={processando ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
            {processando ? 'Apagando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
