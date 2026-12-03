import type { ResumoUltimaExecucaoDTO } from '@/types/dto/backup/ResumoUltimaExecucaoDTO';

export interface ImpactoNaConexaoDTO {
  conexaoId: string;
  agendamentos: number;
  agendamentosAtivos: number;
  nomesDosAgendamentos: string[];
  ultimaExecucao: ResumoUltimaExecucaoDTO | null;
}
