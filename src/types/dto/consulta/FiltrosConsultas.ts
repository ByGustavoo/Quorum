import type { DesempenhoConsulta } from '@/types/enums/DesempenhoConsulta';
import type { DirecaoOrdenacao } from '@/types/enums/DirecaoOrdenacao';
import type { OrdenacaoConsultas } from '@/types/enums/OrdenacaoConsultas';
import type { PeriodoDashboard } from '@/types/enums/PeriodoDashboard';
import type { TipoComando } from '@/types/enums/TipoComando';

export interface FiltrosConsultas {
  periodo: PeriodoDashboard;
  busca: string;
  desempenho: DesempenhoConsulta | null;
  tipo: TipoComando | null;
  ordenacao: OrdenacaoConsultas;
  direcao: DirecaoOrdenacao;
  pagina: number;
}
