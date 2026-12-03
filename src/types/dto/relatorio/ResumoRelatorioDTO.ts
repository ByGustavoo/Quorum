import type { PontoAtividadeDTO } from '@/types/dto/dashboard/PontoAtividadeDTO';
import type { ConsultaRelatorioDTO } from '@/types/dto/relatorio/ConsultaRelatorioDTO';
import type { FaixaDesempenhoDTO } from '@/types/dto/relatorio/FaixaDesempenhoDTO';
import type { IndicadoresRelatorioDTO } from '@/types/dto/relatorio/IndicadoresRelatorioDTO';
import type { GranularidadeRelatorio } from '@/types/enums/GranularidadeRelatorio';

export interface ResumoRelatorioDTO {
  granularidade: GranularidadeRelatorio;
  inicio: string;
  fim: string;
  indicadores: IndicadoresRelatorioDTO;
  evolucao: PontoAtividadeDTO[];
  desempenho: FaixaDesempenhoDTO[];
  consultas: ConsultaRelatorioDTO[];
}
