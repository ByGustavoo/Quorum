import type { ConcessaoDTO } from '@/types/dto/usuario/permissao/ConcessaoDTO';
import type { TipoObjetoPermissao } from '@/types/enums/TipoObjetoPermissao';

export interface ObjetoComPermissoesDTO {
  id: string;
  tipo: TipoObjetoPermissao;
  esquema: string | null;
  nome: string;
  dono: string;
  segurancaDefinidor: boolean;
  colunas: string[];
  concessoes: ConcessaoDTO[];
}
