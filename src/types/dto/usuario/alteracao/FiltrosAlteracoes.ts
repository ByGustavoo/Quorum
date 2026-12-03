import type { FiltroResultadoAlteracao } from '@/types/enums/FiltroResultadoAlteracao';

export interface FiltrosAlteracoes {
  busca: string;
  resultado: FiltroResultadoAlteracao | null;
  papel: string | null;
  pagina: number;
}
