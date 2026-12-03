import type { LucideIcon } from 'lucide-react';
import { Hourglass, TriangleAlert, Zap } from 'lucide-react';
import { Selo } from '@/components/ui';
import type { TomSelo } from '@/components/ui';
import type { DesempenhoConsulta } from '@/types';
import { rotuloDesempenho } from '@/constants/dashboard/dashboard';

const aparencia: Record<DesempenhoConsulta, { tom: TomSelo; icone: LucideIcon }> = {
  RAPIDA: { tom: 'sucesso', icone: Zap },
  MODERADA: { tom: 'aviso', icone: Hourglass },
  LENTA: { tom: 'erro', icone: TriangleAlert },
};

export function SeloDesempenho({ desempenho }: { desempenho: DesempenhoConsulta }) {
  const { tom, icone } = aparencia[desempenho];
  return (
    <Selo tom={tom} icone={icone}>
      {rotuloDesempenho[desempenho]}
    </Selo>
  );
}
