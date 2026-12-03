import type { FrequenciaBackup } from '@/types/dto/backup/FrequenciaBackup';
import type { SelecaoObjetos } from '@/types/dto/backup/SelecaoObjetos';
import type { TipoBackup } from '@/types/enums/TipoBackup';

export interface DadosAgendamentoDTO {
  nome: string;
  conexaoId: string;
  tipo: TipoBackup;
  selecao: SelecaoObjetos;
  frequencia: FrequenciaBackup;
  ativo: boolean;
}
