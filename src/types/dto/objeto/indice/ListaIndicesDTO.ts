import type { IndiceDTO } from '@/types/dto/objeto/indice/IndiceDTO';
import type { SugestaoDeIndiceDTO } from '@/types/dto/objeto/indice/SugestaoDeIndiceDTO';

export interface ListaIndicesDTO {
  geradoEm: string;
  coletaDesde: string;
  indices: IndiceDTO[];
  sugestoes: SugestaoDeIndiceDTO[];
}
