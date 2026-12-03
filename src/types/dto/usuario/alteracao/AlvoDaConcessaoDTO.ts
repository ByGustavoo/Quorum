import type { ReferenciaObjetoPermissaoDTO } from '@/types/dto/usuario/alteracao/ReferenciaObjetoPermissaoDTO';
import type { TipoTodosDoEsquema } from '@/types/enums/TipoTodosDoEsquema';

export type AlvoDaConcessaoDTO =
  | { tipo: 'OBJETO'; objeto: ReferenciaObjetoPermissaoDTO }
  | { tipo: 'TODOS_DO_ESQUEMA'; esquema: string; tipoDeObjeto: TipoTodosDoEsquema };
