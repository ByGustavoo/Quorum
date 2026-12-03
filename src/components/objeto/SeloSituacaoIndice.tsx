import type { LucideIcon } from 'lucide-react';
import { CopyMinus, CopyX, EyeOff, Hourglass, OctagonAlert } from 'lucide-react';
import { Selo } from '@/components/ui';
import type { TomSelo } from '@/components/ui/Selo';
import type { SituacaoIndice } from '@/types';
import { rotuloSituacaoIndice } from '@/constants/objeto/indices';

type SituacaoComSelo = Exclude<SituacaoIndice, 'EM_USO' | 'GARANTE_UNICIDADE'>;

const aparencia: Record<SituacaoComSelo, { tom: TomSelo; icone: LucideIcon }> = {
  INVALIDO: { tom: 'erro', icone: OctagonAlert },
  DUPLICADO: { tom: 'aviso', icone: CopyX },
  REDUNDANTE: { tom: 'aviso', icone: CopyMinus },
  SEM_USO: { tom: 'aviso', icone: EyeOff },
  EM_OBSERVACAO: { tom: 'info', icone: Hourglass },
};

export function temSelo(situacao: SituacaoIndice): situacao is SituacaoComSelo {
  return situacao !== 'EM_USO' && situacao !== 'GARANTE_UNICIDADE';
}

export function SeloSituacaoIndice({ situacao, titulo }: { situacao: SituacaoComSelo; titulo?: string }) {
  const { tom, icone } = aparencia[situacao];
  return (
    <Selo tom={tom} icone={icone} titulo={titulo}>
      {rotuloSituacaoIndice[situacao]}
    </Selo>
  );
}
