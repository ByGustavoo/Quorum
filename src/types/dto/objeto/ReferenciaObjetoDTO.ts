import type { TipoObjetoBanco } from '@/types/enums/TipoObjetoBanco';

export interface ReferenciaObjetoDTO {
  tipo: TipoObjetoBanco;
  esquema: string;
  nome: string;
}
