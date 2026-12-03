import type { BloqueioDTO } from '@/types/dto/usuario/sessao/BloqueioDTO';
import type { EsperaDTO } from '@/types/dto/usuario/sessao/EsperaDTO';
import type { EstadoSessao } from '@/types/enums/EstadoSessao';
import type { TipoProcesso } from '@/types/enums/TipoProcesso';

export interface SessaoDTO {
  pid: number;
  tipo: TipoProcesso;
  processo: string;
  papel: string | null;
  banco: string | null;
  aplicacao: string | null;
  endereco: string | null;
  iniciadaEm: string;
  transacaoDesde: string | null;
  consultaDesde: string | null;
  estadoDesde: string | null;
  estado: EstadoSessao | null;
  espera: EsperaDTO | null;
  consulta: string | null;
  consultaId: string | null;
  bloqueadaPor: number[];
  bloqueios: BloqueioDTO[];
  doQuorum: boolean;
}
