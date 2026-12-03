export interface SugestaoIndiceDTO {
  no: number;
  tabela: string;
  colunas: string[];
  comando: string;
  extensao: string | null;
}
