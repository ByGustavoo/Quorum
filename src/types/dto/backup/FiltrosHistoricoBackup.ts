import type { PeriodoHistoricoBackup } from '@/types/enums/PeriodoHistoricoBackup';
import type { SituacaoExecucao } from '@/types/enums/SituacaoExecucao';

export interface FiltrosHistoricoBackup {
  periodo: PeriodoHistoricoBackup | null;
  banco: string | null;
  situacao: SituacaoExecucao | null;
  pagina: number;
}
