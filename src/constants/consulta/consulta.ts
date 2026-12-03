import type { DirecaoOrdenacao, OrdenacaoConsultas, TipoComando } from '@/types';

export const tiposComando: TipoComando[] = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'OUTRO'];

export const rotuloTipoComando: Record<TipoComando, string> = {
  SELECT: 'SELECT',
  INSERT: 'INSERT',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  OUTRO: 'Outros',
};

export const ordenacoesConsultas: OrdenacaoConsultas[] = ['TEMPO_MEDIO', 'TEMPO_MAXIMO', 'EXECUCOES', 'PERCENTUAL_TEMPO_TOTAL'];

export const direcoesOrdenacao: DirecaoOrdenacao[] = ['ASC', 'DESC'];
