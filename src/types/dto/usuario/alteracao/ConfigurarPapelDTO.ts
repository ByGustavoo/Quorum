export interface ConfigurarPapelDTO {
  tipo: 'CONFIGURAR_PAPEL';
  papel: string;
  parametro: string;
  valor: string | null;
}
