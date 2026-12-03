import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';
import type { ReferenciaObjetoDTO } from '@/types/dto/objeto/ReferenciaObjetoDTO';
import type { ColunaVisaoDTO } from '@/types/dto/objeto/visao/ColunaVisaoDTO';
import type { MaterializacaoDTO } from '@/types/dto/objeto/visao/MaterializacaoDTO';
import type { TipoVisao } from '@/types/enums/TipoVisao';

export interface VisaoDTO {
  id: string;
  tipo: TipoVisao;
  esquema: string;
  nome: string;
  dono: string;
  descricao: string | null;
  definicao: string;
  colunas: ColunaVisaoDTO[];
  dependeDe: ReferenciaObjetoDTO[];
  usadaPor: ReferenciaObjetoDTO[];
  consultas: ConsultaDetalhadaDTO[];
  materializacao: MaterializacaoDTO | null;
}
