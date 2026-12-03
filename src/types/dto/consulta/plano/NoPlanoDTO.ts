import type { BuffersPlanoDTO } from '@/types/dto/consulta/plano/BuffersPlanoDTO';
import type { CondicaoPlanoDTO } from '@/types/dto/consulta/plano/CondicaoPlanoDTO';
import type { MemoriaPlanoDTO } from '@/types/dto/consulta/plano/MemoriaPlanoDTO';
import type { OrdenacaoPlanoDTO } from '@/types/dto/consulta/plano/OrdenacaoPlanoDTO';
import type { EstrategiaAgregacao } from '@/types/enums/EstrategiaAgregacao';
import type { OperacaoPlano } from '@/types/enums/OperacaoPlano';
import type { TipoJuncaoPlano } from '@/types/enums/TipoJuncaoPlano';

export interface NoPlanoDTO {
  id: number;
  tipo: string;
  operacao: OperacaoPlano | null;
  juncao: TipoJuncaoPlano | null;
  estrategia: EstrategiaAgregacao | null;
  sentidoInverso: boolean;
  relacao: string | null;
  apelido: string | null;
  indice: string | null;
  custoInicial: number;
  custoTotal: number;
  linhasEstimadas: number;
  larguraBytes: number;
  tempoInicialMs: number;
  tempoTotalMs: number;
  linhasReais: number;
  lacos: number;
  linhasRemovidasPeloFiltro: number | null;
  condicoes: CondicaoPlanoDTO[];
  buffers: BuffersPlanoDTO;
  ordenacao: OrdenacaoPlanoDTO | null;
  memoria: MemoriaPlanoDTO | null;
  filhos: NoPlanoDTO[];
}
