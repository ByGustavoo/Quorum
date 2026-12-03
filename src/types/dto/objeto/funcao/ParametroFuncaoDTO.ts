import type { ModoParametro } from '@/types/enums/ModoParametro';

export interface ParametroFuncaoDTO {
  nome: string | null;
  tipo: string;
  modo: ModoParametro;
  padrao: string | null;
}
