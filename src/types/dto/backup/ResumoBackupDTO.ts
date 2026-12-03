import type { AlertaBackupDTO } from '@/types/dto/backup/AlertaBackupDTO';
import type { ExecucaoBackupDTO } from '@/types/dto/backup/ExecucaoBackupDTO';
import type { ProximoBackupDTO } from '@/types/dto/backup/ProximoBackupDTO';

export interface ResumoBackupDTO {
  geradoEm: string;
  totalExecucoes: number;
  concluidas: number;
  falhas: number;
  ultimaExecucao: ExecucaoBackupDTO | null;
  proximosAgendamentos: ProximoBackupDTO[];
  ultimasExecucoes: ExecucaoBackupDTO[];
  alertas: AlertaBackupDTO[];
}
