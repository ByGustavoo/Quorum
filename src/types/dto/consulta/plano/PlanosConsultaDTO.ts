import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';
import type { PlanoExecucaoDTO } from '@/types/dto/consulta/plano/PlanoExecucaoDTO';
import type { VersaoPlanoDTO } from '@/types/dto/consulta/plano/VersaoPlanoDTO';

export interface PlanosConsultaDTO {
  consulta: ConsultaDetalhadaDTO;
  posicao: number | null;
  totalDoPeriodo: number;
  idAnterior: string | null;
  idSeguinte: string | null;
  versoes: VersaoPlanoDTO[];
  plano: PlanoExecucaoDTO | null;
}
