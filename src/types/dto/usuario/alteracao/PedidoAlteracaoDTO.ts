import type { OperacaoDTO } from '@/types/dto/usuario/alteracao/OperacaoDTO';
import type { OrigemDaAlteracao } from '@/types/enums/OrigemDaAlteracao';

export interface PedidoAlteracaoDTO {
  operacoes: OperacaoDTO[];
  inversas: OperacaoDTO[] | null;
  desfaz: string | null;
  origem: OrigemDaAlteracao;
}
