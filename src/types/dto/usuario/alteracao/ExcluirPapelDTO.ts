export interface ExcluirPapelDTO {
  tipo: 'EXCLUIR_PAPEL';
  papel: string;
  herdeiro: string | null;
  removerPermissoes: boolean;
  encerrarSessoes: boolean;
}
