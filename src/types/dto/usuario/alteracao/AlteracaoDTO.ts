import type { FalhaDaAlteracaoDTO } from '@/types/dto/usuario/alteracao/FalhaDaAlteracaoDTO';
import type { OperacaoDTO } from '@/types/dto/usuario/alteracao/OperacaoDTO';
import type { OrigemDaAlteracao } from '@/types/enums/OrigemDaAlteracao';
import type { ResultadoAlteracao } from '@/types/enums/ResultadoAlteracao';

export interface AlteracaoDTO {
  id: string;
  feitaEm: string;
  conta: string;
  papelDaConexao: string;
  banco: string;
  origem: OrigemDaAlteracao;
  operacoes: OperacaoDTO[];
  comandos: string[];
  resultado: ResultadoAlteracao;
  falha: FalhaDaAlteracaoDTO | null;
  inversas: OperacaoDTO[] | null;
  desfaz: string | null;
  desfeitaPor: string | null;
}
