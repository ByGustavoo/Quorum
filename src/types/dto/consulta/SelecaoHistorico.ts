import type { PeriodoDashboard } from '@/types/enums/PeriodoDashboard';

export interface SelecaoHistorico {
  consulta: string | null;
  periodo: PeriodoDashboard;
}
