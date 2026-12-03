import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';

export interface PaginaConsultasDTO {
  itens: ConsultaDetalhadaDTO[];
  pagina: number;
  tamanhoPagina: number;
  totalItens: number;
  totalPaginas: number;
  totalDoPeriodo: number;
}
