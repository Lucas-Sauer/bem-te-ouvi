import { createContext, useCallback, useContext, useState } from 'react';
import Icone from './Icone.jsx';

const ToastContext = createContext(null);
const ESTILOS = {
  sucesso: ['bg-primary-800', 'check'],
  erro: ['bg-erro-700', 'alerta'],
  aviso: ['bg-secondary-800', 'alerta']
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const notificar = useCallback((mensagem, tipo = 'sucesso') => {
    const id = Date.now() + Math.random();
    setToasts((lista) => [...lista, { id, mensagem, tipo }]);
    setTimeout(() => setToasts((lista) => lista.filter((t) => t.id !== id)), 5000);
  }, []);

  return (
    <ToastContext.Provider value={{ notificar }}>
      {children}
      <div role="status" aria-live="polite" className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 sm:max-w-sm">
        {toasts.map((t) => (
          <div key={t.id} className={`flex items-start gap-2 px-4 py-3 rounded-lg text-sm text-white ${ESTILOS[t.tipo][0]}`}>
            <Icone nome={ESTILOS[t.tipo][1]} className="w-5 h-5 shrink-0" />
            <span>{t.mensagem}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
