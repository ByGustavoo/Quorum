export interface ConcederParticipacaoDTO {
  tipo: 'CONCEDER_PARTICIPACAO';
  grupo: string;
  membro: string;
  herda: boolean;
  assume: boolean;
  administra: boolean;
}
