import type { LucideIcon } from 'lucide-react';
import { ChartNoAxesColumn, Eraser, KeyRound, ScanLine, Snowflake } from 'lucide-react';
import { Selo } from '@/components/ui';
import type { SituacaoTabela } from '@/types';
import { rotuloSituacaoTabela, tomDaSituacao } from '@/constants/objeto/tabelas';

export const iconeDaSituacaoTabela: Record<SituacaoTabela, LucideIcon> = {
  IDADE_ALTA: Snowflake,
  PRECISA_VACUUM: Eraser,
  LIDA_INTEIRA: ScanLine,
  ESTATISTICAS_DESATUALIZADAS: ChartNoAxesColumn,
  SEM_CHAVE_PRIMARIA: KeyRound,
};

export function SeloSituacaoTabela({ situacao }: { situacao: SituacaoTabela }) {
  return (
    <Selo tom={tomDaSituacao(situacao)} icone={iconeDaSituacaoTabela[situacao]}>
      {rotuloSituacaoTabela[situacao]}
    </Selo>
  );
}
