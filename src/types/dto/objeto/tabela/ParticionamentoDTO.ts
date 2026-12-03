import type { ParticaoDTO } from '@/types/dto/objeto/tabela/ParticaoDTO';
import type { EstrategiaParticionamento } from '@/types/enums/EstrategiaParticionamento';

export interface ParticionamentoDTO {
  estrategia: EstrategiaParticionamento;
  chave: string;
  particoes: ParticaoDTO[];
}
