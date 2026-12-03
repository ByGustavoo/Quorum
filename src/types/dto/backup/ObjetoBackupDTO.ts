import type { TipoObjetoBackup } from '@/types/enums/TipoObjetoBackup';

export interface ObjetoBackupDTO {
  id: string;
  tipo: TipoObjetoBackup;
  esquema: string;
  nome: string;
  tamanhoBytes: number | null;
}
