import type { VisaoDTO } from '@/types/dto/objeto/visao/VisaoDTO';

export interface ListaVisoesDTO {
  geradoEm: string;
  visoes: VisaoDTO[];
}
