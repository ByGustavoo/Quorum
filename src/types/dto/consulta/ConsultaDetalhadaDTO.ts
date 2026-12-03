import type { ConsultaResumoDTO } from '@/types/dto/dashboard/ConsultaResumoDTO';
import type { TipoComando } from '@/types/enums/TipoComando';

export interface ConsultaDetalhadaDTO extends ConsultaResumoDTO {
  tipo: TipoComando;
  tempoTotalMs: number;
  tempoMinimoMs: number;
  tempoMaximoMs: number;
  linhasPorExecucao: number;
}
