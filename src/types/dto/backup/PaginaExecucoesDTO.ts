import type { ExecucaoBackupDTO } from '@/types/dto/backup/ExecucaoBackupDTO';

export interface PaginaExecucoesDTO {
  geradoEm: string;
  itens: ExecucaoBackupDTO[];
  pagina: number;
  itensPorPagina: number;
  totalItens: number;
  totalPaginas: number;
  totalRegistradas: number;
  bancos: string[];
}
