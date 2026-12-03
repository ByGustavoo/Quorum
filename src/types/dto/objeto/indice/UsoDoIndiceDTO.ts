import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';

export interface UsoDoIndiceDTO {
  consulta: ConsultaDetalhadaDTO;
  etapa: string;
  leiturasPorExecucao: number;
  versao: string;
  versaoAtual: string;
  usadoAte: string | null;
}
