import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';

export interface SugestaoDeIndiceDTO {
  tabela: string;
  colunas: string[];
  comando: string;
  extensao: string | null;
  consultas: ConsultaDetalhadaDTO[];
}
