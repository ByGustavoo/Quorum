import type { ReferenciaObjetoDTO } from '@/types/dto/objeto/ReferenciaObjetoDTO';
import type { EventoGatilho } from '@/types/enums/EventoGatilho';
import type { MomentoGatilho } from '@/types/enums/MomentoGatilho';
import type { NivelGatilho } from '@/types/enums/NivelGatilho';

export interface GatilhoDaFuncaoDTO {
  nome: string;
  tabela: ReferenciaObjetoDTO;
  momento: MomentoGatilho;
  eventos: EventoGatilho[];
  nivel: NivelGatilho;
  ativo: boolean;
}
