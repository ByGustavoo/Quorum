import type { ObjetoBackupDTO } from '@/types/dto/backup/ObjetoBackupDTO';

export interface ObjetosDoBancoDTO {
  conexaoId: string;
  banco: string;
  objetos: ObjetoBackupDTO[];
}
