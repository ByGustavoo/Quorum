import { useCallback, useEffect, useRef, useState } from 'react';
import type { DependencyList } from 'react';

interface IndicadoresRolagem {
  rolavel: boolean;
  acima: boolean;
  abaixo: boolean;
}

function medirIndicadores(elemento: HTMLElement): IndicadoresRolagem {
  return {
    rolavel: elemento.scrollHeight > elemento.clientHeight + 1,
    acima: elemento.scrollTop > 1,
    abaixo: elemento.scrollTop + elemento.clientHeight < elemento.scrollHeight - 1,
  };
}

function mesmosIndicadores(a: IndicadoresRolagem, b: IndicadoresRolagem): boolean {
  return a.rolavel === b.rolavel && a.acima === b.acima && a.abaixo === b.abaixo;
}

export function useIndicadoresRolagem<T extends HTMLElement>(dependencias: DependencyList) {
  const ref = useRef<T>(null);
  const [indicadores, setIndicadores] = useState<IndicadoresRolagem>({ rolavel: false, acima: false, abaixo: false });

  const medir = useCallback(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const proximos = medirIndicadores(elemento);
    setIndicadores((atuais) => (mesmosIndicadores(atuais, proximos) ? atuais : proximos));
  }, []);

  useEffect(() => {
    const elemento = ref.current;
    if (!elemento) return;
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    Array.from(elemento.children).forEach((filho) => observador.observe(filho));
    medir();
    return () => observador.disconnect();
  }, [medir, ...dependencias]);

  return { ref, medir, ...indicadores };
}
