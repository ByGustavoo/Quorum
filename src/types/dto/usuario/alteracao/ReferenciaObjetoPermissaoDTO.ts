import type { TipoObjetoPermissao } from '@/types/enums/TipoObjetoPermissao';

export interface ReferenciaObjetoPermissaoDTO {
  id: string;
  tipo: TipoObjetoPermissao;
  esquema: string | null;
  nome: string;
}
