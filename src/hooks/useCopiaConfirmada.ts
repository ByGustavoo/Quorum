import { useCallback, useEffect, useState } from 'react';
import { copiarTexto } from '@/utils/areaTransferencia';

const DURACAO_CONFIRMACAO_MS = 2400;

export function useCopiaMarcada<T>() {
  const [copiado, setCopiado] = useState<T | null>(null);

  useEffect(() => {
    if (copiado === null) return;
    const temporizador = window.setTimeout(() => setCopiado(null), DURACAO_CONFIRMACAO_MS);
    return () => window.clearTimeout(temporizador);
  }, [copiado]);

  const copiar = useCallback(async (texto: string, marca: T): Promise<boolean> => {
    const copiou = await copiarTexto(texto);
    if (copiou) setCopiado(marca);
    return copiou;
  }, []);

  const esquecer = useCallback(() => setCopiado(null), []);

  return { copiado, copiar, esquecer };
}

export function useCopiaConfirmada() {
  const { copiado, copiar, esquecer } = useCopiaMarcada<true>();
  const copiarTextoConfirmado = useCallback((texto: string) => copiar(texto, true), [copiar]);
  return { copiado: copiado !== null, copiar: copiarTextoConfirmado, esquecer };
}
