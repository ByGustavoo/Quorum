import type { AbaIndices } from '@/types/enums/AbaIndices';
import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { FiltroSituacaoIndice } from '@/types/enums/FiltroSituacaoIndice';
import type { OrdenacaoIndices } from '@/types/enums/OrdenacaoIndices';

export interface FiltrosIndices {
  busca: string;
  esquema: string | null;
  tabela: string | null;
  situacao: FiltroSituacaoIndice | null;
  ordenacao: OrdenacaoIndices;
  direcao: DirecaoOrdenacao;
  pagina: number;
  aba: AbaIndices;
}
