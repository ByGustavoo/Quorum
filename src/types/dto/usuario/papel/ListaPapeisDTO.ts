import type { PapelDTO } from '@/types/dto/usuario/papel/PapelDTO';

export interface ListaPapeisDTO {
  geradoEm: string;
  coletaDesde: string;
  papelDaConexao: string;
  limiteOciosoEmTransacao: string | null;
  papeis: PapelDTO[];
}
