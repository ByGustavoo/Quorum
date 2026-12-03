import type { TabelaDTO } from '@/types/dto/objeto/tabela/TabelaDTO';

export interface ListaTabelasDTO {
  geradoEm: string;
  coletaDesde: string;
  tabelas: TabelaDTO[];
}
