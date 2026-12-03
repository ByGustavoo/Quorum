import type { FiltroDeAcesso } from '@/types/enums/FiltroDeAcesso';
import type { FiltroDePapel } from '@/types/enums/FiltroDePapel';
import type { ModoPermissoes } from '@/types/enums/ModoPermissoes';
import type { SituacaoPermissao } from '@/types/enums/SituacaoPermissao';
import type { TipoObjetoPermissao } from '@/types/enums/TipoObjetoPermissao';

export interface FiltrosPermissoes {
  modo: ModoPermissoes;
  papel: string | null;
  objeto: string | null;
  comparado: string | null;
  busca: string;
  esquema: string | null;
  tipoObjeto: TipoObjetoPermissao | null;
  tipoPapel: FiltroDePapel | null;
  acesso: FiltroDeAcesso | null;
  situacao: SituacaoPermissao | null;
  soDiferencas: boolean;
  pagina: number;
}
