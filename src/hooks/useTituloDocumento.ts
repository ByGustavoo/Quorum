import { useEffect } from 'react';
import { definirTituloBase } from '@/utils/tituloDocumento';

export function useTituloDocumento(titulo: string): void {
  useEffect(() => {
    definirTituloBase(titulo);
  }, [titulo]);
}
