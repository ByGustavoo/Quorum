import type { ConsultaResumoDTO } from '@/types/dto/dashboard/ConsultaResumoDTO';

export interface ConsultaRelatorioDTO extends ConsultaResumoDTO {
  variacaoTempoMedio: number | null;
}
