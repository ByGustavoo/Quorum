import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';
import type { PontoHistoricoDTO } from '@/types/dto/consulta/PontoHistoricoDTO';
import type { TrocaDePlanoDTO } from '@/types/dto/consulta/TrocaDePlanoDTO';
import type { PeriodoDashboard } from '@/types/enums/PeriodoDashboard';

export interface HistoricoConsultaDTO {
  periodo: PeriodoDashboard;
  consulta: ConsultaDetalhadaDTO;
  variacaoExecucoes: number | null;
  variacaoTempoMedio: number | null;
  posicao: number | null;
  totalDoPeriodo: number;
  idAnterior: string | null;
  idSeguinte: string | null;
  pontos: PontoHistoricoDTO[];
  trocasDePlano: TrocaDePlanoDTO[];
}
