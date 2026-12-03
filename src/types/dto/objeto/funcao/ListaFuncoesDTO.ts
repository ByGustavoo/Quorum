import type { FuncaoDTO } from '@/types/dto/objeto/funcao/FuncaoDTO';
import type { RastreamentoFuncoes } from '@/types/enums/RastreamentoFuncoes';

export interface ListaFuncoesDTO {
  geradoEm: string;
  coletaDesde: string;
  rastreamento: RastreamentoFuncoes;
  funcoes: FuncaoDTO[];
}
