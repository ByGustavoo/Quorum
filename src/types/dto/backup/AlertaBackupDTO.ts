import type { TipoAlertaBackup } from '@/types/enums/TipoAlertaBackup';

export interface AlertaBackupDTO {
  id: string;
  tipo: TipoAlertaBackup;
  nome: string;
  banco: string;
  ocorridoEm: string;
  motivo: string | null;
  agendamentoId: string | null;
  execucaoId: string | null;
}
