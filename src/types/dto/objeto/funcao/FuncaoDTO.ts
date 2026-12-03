import type { ConsultaDetalhadaDTO } from '@/types/dto/consulta/ConsultaDetalhadaDTO';
import type { GatilhoDaFuncaoDTO } from '@/types/dto/objeto/funcao/GatilhoDaFuncaoDTO';
import type { IndiceDaFuncaoDTO } from '@/types/dto/objeto/funcao/IndiceDaFuncaoDTO';
import type { ParametroFuncaoDTO } from '@/types/dto/objeto/funcao/ParametroFuncaoDTO';
import type { UsoDaFuncaoDTO } from '@/types/dto/objeto/funcao/UsoDaFuncaoDTO';
import type { ReferenciaObjetoDTO } from '@/types/dto/objeto/ReferenciaObjetoDTO';
import type { TipoFuncao } from '@/types/enums/TipoFuncao';
import type { VolatilidadeFuncao } from '@/types/enums/VolatilidadeFuncao';

export interface FuncaoDTO {
  id: string;
  esquema: string;
  nome: string;
  argumentos: string;
  tipo: TipoFuncao;
  linguagem: string;
  retorno: string | null;
  parametros: ParametroFuncaoDTO[];
  volatilidade: VolatilidadeFuncao;
  estrita: boolean;
  segurancaDefinidor: boolean;
  configuracoes: string[];
  dono: string;
  descricao: string | null;
  definicao: string;
  observadaDesde: string;
  uso: UsoDaFuncaoDTO | null;
  gatilhos: GatilhoDaFuncaoDTO[];
  indices: IndiceDaFuncaoDTO[];
  visoes: ReferenciaObjetoDTO[];
  consultas: ConsultaDetalhadaDTO[];
}
