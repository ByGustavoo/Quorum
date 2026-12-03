import type { MetodoOrdenacao } from '@/types/enums/MetodoOrdenacao';

export interface OrdenacaoPlanoDTO {
  metodo: MetodoOrdenacao;
  espacoKb: number;
  emDisco: boolean;
}
