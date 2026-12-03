import { useEffect } from 'react';
import { useConexao } from '@/providers/ProvedorConexao';

export function useSessaoEncerrada(sessaoEncerrada: boolean) {
  const { marcarDesconectada } = useConexao();

  useEffect(() => {
    if (sessaoEncerrada) marcarDesconectada();
  }, [sessaoEncerrada, marcarDesconectada]);
}
