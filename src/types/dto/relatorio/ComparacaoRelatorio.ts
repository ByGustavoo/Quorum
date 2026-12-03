import type { ResumoRelatorioDTO } from '@/types/dto/relatorio/ResumoRelatorioDTO';

export interface ComparacaoRelatorio {
  principal: ResumoRelatorioDTO;
  base: ResumoRelatorioDTO;
}
