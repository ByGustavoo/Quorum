export interface ParticaoDTO {
  id: string;
  esquema: string;
  nome: string;
  limites: string;
  tamanhoBytes: number;
  linhas: number;
  linhasMortas: number;
  idadeTransacoes: number;
  ultimoVacuum: string | null;
  ultimoAutovacuum: string | null;
}
