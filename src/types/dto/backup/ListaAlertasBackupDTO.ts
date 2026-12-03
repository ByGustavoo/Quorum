import type { AlertaBackupDTO } from '@/types/dto/backup/AlertaBackupDTO';

export interface ListaAlertasBackupDTO {
  geradoEm: string;
  alertas: AlertaBackupDTO[];
}
