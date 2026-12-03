import type { ParticipacaoDTO } from '@/types/dto/usuario/papel/ParticipacaoDTO';

export interface PapelDasPermissoesDTO {
  nome: string;
  descricao: string | null;
  login: boolean;
  superusuario: boolean;
  membroDe: ParticipacaoDTO[];
}
