import type { TipoCondicaoPlano } from '@/types/enums/TipoCondicaoPlano';

export interface CondicaoPlanoDTO {
  tipo: TipoCondicaoPlano;
  expressao: string;
}
