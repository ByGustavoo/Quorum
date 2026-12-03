import { useEffect, useMemo } from 'react';
import { paginarLista } from '@/utils/paginacaoLocal';

export function usePaginaDaLista<T>(
  itens: T[],
  pagina: number,
  carregado: boolean,
  mudarFiltros: (mudanca: { pagina: number }) => void,
) {
  const paginaAtual = useMemo(() => paginarLista(itens, pagina), [itens, pagina]);
  const foraDaLista = carregado && paginaAtual.pagina !== pagina;

  useEffect(() => {
    if (foraDaLista) mudarFiltros({ pagina: paginaAtual.pagina });
  }, [foraDaLista, paginaAtual.pagina, mudarFiltros]);

  return paginaAtual;
}
