import type { CodigoPermissao } from '@/types';

import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import { possui } from '@/constants/administracao/permissoesConta';

export function usePermissao(codigo: CodigoPermissao): boolean {
  const { usuario } = useAutenticacao();
  return possui(usuario, codigo);
}
