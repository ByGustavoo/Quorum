import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';

export interface LeituraDaTabelaDTO {
  consulta: ConsultaDetalhadaDTO;
  etapa: string;
  indice: string | null;
  leiturasPorExecucao: number;
}
