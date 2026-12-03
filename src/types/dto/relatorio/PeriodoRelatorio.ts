import type { GranularidadeRelatorio } from '@/types/enums/GranularidadeRelatorio';

export interface PeriodoRelatorio {
  granularidade: GranularidadeRelatorio;
  inicio: string;
}
