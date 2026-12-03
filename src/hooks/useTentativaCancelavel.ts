import { useCallback, useEffect, useRef } from 'react';

export function useTentativaCancelavel() {
  const controlador = useRef<AbortController | null>(null);

  useEffect(() => () => controlador.current?.abort(), []);

  const iniciar = useCallback((): AbortController => {
    controlador.current?.abort();
    const tentativa = new AbortController();
    controlador.current = tentativa;
    return tentativa;
  }, []);

  const cancelar = useCallback(() => controlador.current?.abort(), []);

  return { iniciar, cancelar };
}
