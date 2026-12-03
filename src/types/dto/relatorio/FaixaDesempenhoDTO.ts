import type { DesempenhoConsulta } from '@/types/enums/DesempenhoConsulta';

export interface FaixaDesempenhoDTO {
  desempenho: DesempenhoConsulta;
  consultasDistintas: number;
  quantidadeExecucoes: number;
  percentualExecucoes: number;
  percentualTempoTotal: number;
}
