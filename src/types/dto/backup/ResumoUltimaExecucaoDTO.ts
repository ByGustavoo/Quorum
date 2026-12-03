import type { SituacaoExecucao } from '@/types/enums/SituacaoExecucao';

export interface ResumoUltimaExecucaoDTO {
  id: string;
  situacao: SituacaoExecucao;
  iniciadaEm: string;
}
