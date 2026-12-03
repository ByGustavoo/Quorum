import type { ObjetoComPermissoesDTO } from '@/types';

export const PROBLEMAS_ALTERACAO = {
  permissaoNegada: '/problems/database-permission-denied',
  dependencias: '/problems/database-dependent-objects',
  duplicado: '/problems/database-duplicate-object',
  inexistente: '/problems/database-undefined-object',
  participacaoInvalida: '/problems/database-invalid-grant',
  emUso: '/problems/database-object-in-use',
  recusado: '/problems/database-command-failed',
} as const;

export type ProblemaAlteracao = keyof typeof PROBLEMAS_ALTERACAO;

export function instanteDaValidade(validade: string): string {
  const [ano, mes, dia] = validade.split('-').map(Number);
  return new Date(ano ?? 1970, (mes ?? 1) - 1, dia ?? 1).toISOString();
}

export const PUBLICO = 'PUBLIC';

export function nomeCompleto(objeto: Pick<ObjetoComPermissoesDTO, 'esquema' | 'nome'>): string {
  return objeto.esquema ? `${objeto.esquema}.${objeto.nome}` : objeto.nome;
}
