export interface PontoHistoricoDTO {
  instante: string;
  quantidadeExecucoes: number;
  tempoMedioMs: number | null;
  tempoMaximoMs: number | null;
}
