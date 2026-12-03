import type { AlteracaoDTO } from '@/types/dto/usuario/alteracao/AlteracaoDTO';

export interface ListaAlteracoesDTO {
  geradoEm: string;
  papelDaConexao: string;
  alteracoes: AlteracaoDTO[];
}
