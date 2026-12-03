import type { CategoriaAuditoria } from '@/types/enums/CategoriaAuditoria';
import type { ModuloAuditoria } from '@/types/enums/ModuloAuditoria';
import type { PeriodoAuditoria } from '@/types/enums/PeriodoAuditoria';
import type { ResultadoAuditoria } from '@/types/enums/ResultadoAuditoria';

export interface FiltrosAuditoria {
  busca: string;
  conta: string | null;
  categoria: CategoriaAuditoria | null;
  modulo: ModuloAuditoria | null;
  resultado: ResultadoAuditoria | null;
  periodo: PeriodoAuditoria | null;
  pagina: number;
}
