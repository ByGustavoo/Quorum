import { useMemo, useState } from 'react';
import { indexarPermissoes } from '@/constants/usuario/permissoes';
import type { IndiceDasPermissoes } from '@/constants/usuario/permissoes';
import { usuarioService } from '@/services';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';

export interface PermissoesSobDemanda {
  indice: IndiceDasPermissoes | null;
  carregando: boolean;
  falhou: boolean;
  recarregar: () => void;
}

export function usePermissoesSobDemanda(pedidas: boolean): PermissoesSobDemanda {
  const [pedir, setPedir] = useState(false);
  if (pedidas && !pedir) setPedir(true);

  const resultado = useDadosAssincronos(
    (signal) => (pedir ? usuarioService.listarPermissoes(signal) : Promise.resolve(null)),
    [pedir],
  );
  const indice = useMemo(() => (resultado.dados ? indexarPermissoes(resultado.dados) : null), [resultado.dados]);

  return {
    indice,
    carregando: indice === null && resultado.erro === null,
    falhou: resultado.erro !== null,
    recarregar: resultado.recarregar,
  };
}
