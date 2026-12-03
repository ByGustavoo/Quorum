import { clienteHttp } from '@/api/clienteHttp';
import { rotasApi } from '@/api/rotasApi';
import type { ComparacaoRelatorio, PeriodoRelatorio, ResumoRelatorioDTO } from '@/types';

export const relatorioService = {
  buscarResumo(periodo: PeriodoRelatorio, signal?: AbortSignal): Promise<ResumoRelatorioDTO> {
    return clienteHttp.get<ResumoRelatorioDTO>(rotasApi.relatorios.resumo, {
      consulta: { granularidade: periodo.granularidade, inicio: periodo.inicio },
      signal,
    });
  },

  async buscarComparacao(
    periodo: PeriodoRelatorio,
    base: PeriodoRelatorio,
    signal?: AbortSignal,
  ): Promise<ComparacaoRelatorio> {
    const [principal, resumoDaBase] = await Promise.all([
      relatorioService.buscarResumo(periodo, signal),
      relatorioService.buscarResumo(base, signal),
    ]);
    return { principal, base: resumoDaBase };
  },
};
