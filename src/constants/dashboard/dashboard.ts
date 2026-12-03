import type { DesempenhoConsulta, PeriodoDashboard } from '@/types';

export const periodosDashboard: PeriodoDashboard[] = ['ULTIMA_HORA', 'ULTIMAS_24_HORAS', 'ULTIMOS_7_DIAS', 'ULTIMOS_30_DIAS'];

export const rotuloPeriodo: Record<PeriodoDashboard, string> = {
  ULTIMA_HORA: '1 h',
  ULTIMAS_24_HORAS: '24 h',
  ULTIMOS_7_DIAS: '7 dias',
  ULTIMOS_30_DIAS: '30 dias',
};

export const descricaoPeriodo: Record<PeriodoDashboard, string> = {
  ULTIMA_HORA: 'na última hora',
  ULTIMAS_24_HORAS: 'nas últimas 24 horas',
  ULTIMOS_7_DIAS: 'nos últimos 7 dias',
  ULTIMOS_30_DIAS: 'nos últimos 30 dias',
};

export const desempenhosConsulta: DesempenhoConsulta[] = ['RAPIDA', 'MODERADA', 'LENTA'];

export const rotuloDesempenho: Record<DesempenhoConsulta, string> = {
  RAPIDA: 'Rápida',
  MODERADA: 'Moderada',
  LENTA: 'Lenta',
};

export const rotuloFaixaDesempenho: Record<DesempenhoConsulta, string> = {
  RAPIDA: 'Rápidas',
  MODERADA: 'Moderadas',
  LENTA: 'Lentas',
};
