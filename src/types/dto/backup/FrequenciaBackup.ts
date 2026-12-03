import type { UnidadeIntervalo } from '@/types/enums/UnidadeIntervalo';

export type FrequenciaBackup =
  | { tipo: 'DIARIA'; horario: string }
  | { tipo: 'SEMANAL'; diaDaSemana: number; horario: string }
  | { tipo: 'MENSAL'; diaDoMes: number; horario: string }
  | { tipo: 'PERSONALIZADA'; intervalo: number; unidade: UnidadeIntervalo; horario: string };
