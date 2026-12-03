import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { OrdenacaoTabelas } from '@/types/enums/OrdenacaoTabelas';
import type { SituacaoTabela } from '@/types/enums/SituacaoTabela';

export interface FiltrosTabelas {
  busca: string;
  esquema: string | null;
  situacao: SituacaoTabela | null;
  ordenacao: OrdenacaoTabelas;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
