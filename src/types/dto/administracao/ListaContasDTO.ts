import type { ContaDTO } from '@/types/dto/administracao/ContaDTO';

export interface ListaContasDTO {
  geradoEm: string;
  contaAtual: string;
  contas: ContaDTO[];
}
