import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { EstadoExibido } from '@/types/enums/EstadoExibido';
import type { OrdenacaoSessoes } from '@/types/enums/OrdenacaoSessoes';
import type { SituacaoSessao } from '@/types/enums/SituacaoSessao';

export interface FiltrosSessoes {
  busca: string;
  banco: string | null;
  estado: EstadoExibido | null;
  situacao: SituacaoSessao | null;
  papel: string | null;
  processos: boolean;
  automatica: boolean;
  ordenacao: OrdenacaoSessoes;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
