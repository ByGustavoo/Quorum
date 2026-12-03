import type { AgendamentoBackupDTO } from '@/types/dto/backup/AgendamentoBackupDTO';

export interface ListaAgendamentosDTO {
  geradoEm: string;
  agendamentos: AgendamentoBackupDTO[];
}
