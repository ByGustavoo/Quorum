import type { TipoAlvoAuditoria } from '@/types/enums/TipoAlvoAuditoria';

export interface AlvoAuditoriaDTO {
  tipo: TipoAlvoAuditoria;
  id: string;
  rotulo: string;
}
