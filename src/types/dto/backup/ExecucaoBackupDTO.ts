import type { SelecaoObjetos } from '@/types/dto/backup/SelecaoObjetos';
import type { EtapaExecucao } from '@/types/enums/EtapaExecucao';
import type { OrigemExecucao } from '@/types/enums/OrigemExecucao';
import type { SituacaoExecucao } from '@/types/enums/SituacaoExecucao';
import type { TipoBackup } from '@/types/enums/TipoBackup';

export interface ExecucaoBackupDTO {
  id: string;
  nome: string;
  origem: OrigemExecucao;
  agendamentoId: string | null;
  conexaoId: string | null;
  conexaoNome: string;
  banco: string;
  tipo: TipoBackup;
  selecao: SelecaoObjetos;
  objetosIncluidos: number;
  objetosProcessados: number;
  objetoAtual: string | null;
  etapa: EtapaExecucao;
  arquivo: string | null;
  iniciadaEm: string;
  duracaoMs: number | null;
  bytesTransferidos: number;
  tamanhoBytes: number | null;
  situacao: SituacaoExecucao;
  progresso: number | null;
  interrompida: boolean;
  motivoDaFalha: string | null;
}
