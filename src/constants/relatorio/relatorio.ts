import type { GranularidadeRelatorio } from '@/types';

export const rotuloGranularidade: Record<GranularidadeRelatorio, string> = {
  DIA: 'Dia',
  SEMANA: 'Semana',
  MES: 'Mês',
};

export const passoAnterior: Record<GranularidadeRelatorio, string> = {
  DIA: 'Dia anterior',
  SEMANA: 'Semana anterior',
  MES: 'Mês anterior',
};

export const passoSeguinte: Record<GranularidadeRelatorio, string> = {
  DIA: 'Dia seguinte',
  SEMANA: 'Semana seguinte',
  MES: 'Mês seguinte',
};
