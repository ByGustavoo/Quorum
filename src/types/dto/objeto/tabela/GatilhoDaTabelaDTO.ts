import type { EventoGatilho } from '@/types/enums/EventoGatilho';
import type { MomentoGatilho } from '@/types/enums/MomentoGatilho';
import type { NivelGatilho } from '@/types/enums/NivelGatilho';

export interface GatilhoDaTabelaDTO {
  nome: string;
  funcao: string;
  momento: MomentoGatilho;
  eventos: EventoGatilho[];
  nivel: NivelGatilho;
  ativo: boolean;
}
