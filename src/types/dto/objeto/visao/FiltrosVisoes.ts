import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { FiltroSituacaoVisao } from '@/types/enums/FiltroSituacaoVisao';
import type { OrdenacaoVisoes } from '@/types/enums/OrdenacaoVisoes';
import type { TipoVisao } from '@/types/enums/TipoVisao';

export interface FiltrosVisoes {
  busca: string;
  tipo: TipoVisao | null;
  esquema: string | null;
  situacao: FiltroSituacaoVisao | null;
  ordenacao: OrdenacaoVisoes;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
