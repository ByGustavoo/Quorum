import type { NoPlanoDTO } from '@/types/dto/consulta/plano/NoPlanoDTO';
import type { SugestaoIndiceDTO } from '@/types/dto/consulta/plano/SugestaoIndiceDTO';

export interface PlanoExecucaoDTO {
  id: string;
  registradoEm: string;
  tempoPlanejamentoMs: number;
  tempoExecucaoMs: number;
  raiz: NoPlanoDTO;
  sugestoes: SugestaoIndiceDTO[];
}
