import type { TipoBloqueio } from '@/types/enums/TipoBloqueio';

export interface BloqueioDTO {
  tipo: TipoBloqueio;
  alvo: string | null;
  modo: string;
  concedido: boolean;
}
