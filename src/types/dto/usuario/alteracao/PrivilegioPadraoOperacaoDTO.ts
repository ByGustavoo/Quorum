import type { Privilegio } from '@/types/enums/Privilegio';
import type { TipoPrivilegioPadrao } from '@/types/enums/TipoPrivilegioPadrao';

export interface PrivilegioPadraoOperacaoDTO {
  tipo: 'PRIVILEGIO_PADRAO';
  acao: 'CONCEDER' | 'REVOGAR';
  criador: string;
  esquema: string | null;
  tipoDeObjeto: TipoPrivilegioPadrao;
  beneficiario: string;
  privilegios: Privilegio[];
}
