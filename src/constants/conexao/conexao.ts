import type { TipoBanco } from '@/types';

export const PROBLEMAS_CONEXAO = {
  autenticacao: '/problems/connection-authentication-failed',
  servidorInacessivel: '/problems/connection-unreachable',
  bancoInexistente: '/problems/connection-database-not-found',
  tempoEsgotado: '/problems/connection-timeout',
} as const;

export const rotuloTipoBanco: Record<TipoBanco, string> = {
  POSTGRESQL: 'PostgreSQL',
};
