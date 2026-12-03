export interface PapelDasSessoesDTO {
  nome: string;
  limiteConexoes: number | null;
  configuracoes: string[];
  ociosasEmTransacao30Dias: number;
}
