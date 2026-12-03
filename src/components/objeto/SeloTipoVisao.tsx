import { Eye, Layers } from 'lucide-react';
import { Selo } from '@/components/ui';
import type { TipoVisao } from '@/types';
import { rotuloTipoVisao } from '@/constants/objeto/visoes';

export function SeloTipoVisao({ tipo }: { tipo: TipoVisao }) {
  return (
    <Selo tom={tipo === 'MATERIALIZADA' ? 'info' : 'neutro'} icone={tipo === 'MATERIALIZADA' ? Layers : Eye}>
      {rotuloTipoVisao[tipo]}
    </Selo>
  );
}
