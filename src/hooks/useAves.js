import { useCallback, useEffect, useState } from 'react';
import { obterAves } from '../servicos/avesService.js';

export function useAves() {
  const [aves, setAves] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [offline, setOffline] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    const resultado = await obterAves();
    setAves(resultado.aves);
    setOffline(resultado.offline);
    setCarregando(false);
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  return { aves, setAves, carregando, offline, recarregar: carregar };
}
