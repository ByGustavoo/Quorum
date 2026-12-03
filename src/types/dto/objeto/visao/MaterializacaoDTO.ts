import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';

export interface MaterializacaoDTO {
  populada: boolean;
  tamanhoBytes: number;
  linhas: number;
  ultimaAtualizacao: string | null;
  atualizacao: ConsultaDetalhadaDTO | null;
}
