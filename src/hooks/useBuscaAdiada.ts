import { useEffect, useState } from 'react';
import { limparBusca } from '@/constants/consulta/buscaConsultas';

const ESPERA_DA_BUSCA_MS = 250;

export function useBuscaAdiada(buscaAplicada: string, mudarFiltros: (mudanca: { busca: string }) => void) {
  const [busca, setBusca] = useState(buscaAplicada);
  const buscaDigitada = limparBusca(busca);

  useEffect(() => {
    if (buscaDigitada === buscaAplicada) return;
    const temporizador = window.setTimeout(() => mudarFiltros({ busca: buscaDigitada }), ESPERA_DA_BUSCA_MS);
    return () => window.clearTimeout(temporizador);
  }, [buscaDigitada, buscaAplicada, mudarFiltros]);

  return { busca, setBusca, buscaDigitada };
}
