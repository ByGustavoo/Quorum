import type { RestricaoIndice } from '@/types/enums/RestricaoIndice';

export interface IndiceDaTabelaDTO {
  id: string;
  nome: string;
  colunas: string[];
  restricao: RestricaoIndice | null;
  unico: boolean;
  valido: boolean;
  tamanhoBytes: number;
  leituras: number;
}
