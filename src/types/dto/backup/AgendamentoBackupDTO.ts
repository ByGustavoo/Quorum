import type { FrequenciaBackup } from '@/types/dto/backup/FrequenciaBackup';
import type { ResumoUltimaExecucaoDTO } from '@/types/dto/backup/ResumoUltimaExecucaoDTO';
import type { SelecaoObjetos } from '@/types/dto/backup/SelecaoObjetos';
import type { SituacaoAgendamento } from '@/types/enums/SituacaoAgendamento';
import type { TipoBackup } from '@/types/enums/TipoBackup';

export interface AgendamentoBackupDTO {
  id: string;
  nome: string;
  conexaoId: string | null;
  conexaoNome: string;
  banco: string;
  tipo: TipoBackup;
  selecao: SelecaoObjetos;
  frequencia: FrequenciaBackup;
  ativo: boolean;
  situacao: SituacaoAgendamento;
  vigenteDesde: string;
  proximaExecucaoEm: string | null;
  lembreteEm: string | null;
  ultimaExecucao: ResumoUltimaExecucaoDTO | null;
  criadoEm: string;
  atualizadoEm: string;
}
