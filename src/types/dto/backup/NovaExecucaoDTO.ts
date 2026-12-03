import type { SelecaoObjetos } from '@/types/dto/backup/SelecaoObjetos';
import type { TipoBackup } from '@/types/enums/TipoBackup';

export interface NovaExecucaoDTO {
  nome: string | null;
  conexaoId: string;
  tipo: TipoBackup;
  selecao: SelecaoObjetos;
}
