import type { TipoObjetoBanco } from '@/types/enums/TipoObjetoBanco';

export interface TabelaDoIndiceDTO {
  tipo: Exclude<TipoObjetoBanco, 'VISAO'>;
  esquema: string;
  nome: string;
  tamanhoBytes: number;
  linhas: number;
  insercoes: number;
  atualizacoes: number;
  atualizacoesHot: number;
}
