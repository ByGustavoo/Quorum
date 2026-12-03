import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { OrdenacaoFuncoes } from '@/types/enums/OrdenacaoFuncoes';
import type { SituacaoFuncao } from '@/types/enums/SituacaoFuncao';
import type { TipoFuncao } from '@/types/enums/TipoFuncao';

export interface FiltrosFuncoes {
  busca: string;
  tipo: TipoFuncao | null;
  esquema: string | null;
  linguagem: string | null;
  situacao: SituacaoFuncao | null;
  ordenacao: OrdenacaoFuncoes;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
