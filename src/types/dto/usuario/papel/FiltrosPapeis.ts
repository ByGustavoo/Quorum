import type { AtributoPapel } from '@/types/enums/AtributoPapel';
import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { OrdenacaoPapeis } from '@/types/enums/OrdenacaoPapeis';
import type { SituacaoPapel } from '@/types/enums/SituacaoPapel';
import type { TipoPapel } from '@/types/enums/TipoPapel';

export interface FiltrosPapeis {
  busca: string;
  tipo: TipoPapel | null;
  atributo: AtributoPapel | null;
  situacao: SituacaoPapel | null;
  ordenacao: OrdenacaoPapeis;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
