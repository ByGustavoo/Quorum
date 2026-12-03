import { useEffect, useReducer, useRef } from 'react';

export interface ItemComSaida<T> {
  chave: string;
  item: T;
  saindo: boolean;
  chegou: boolean;
}

interface ItemSaindo<T> {
  item: T;
  posicao: number;
}

const CONSULTA_MOVIMENTO_REDUZIDO = '(prefers-reduced-motion: reduce)';

export function duracaoDaSaida(duracaoMs: number): number {
  return window.matchMedia(CONSULTA_MOVIMENTO_REDUZIDO).matches ? 0 : duracaoMs;
}

export function useListaComSaida<T>(itens: readonly T[], chaveDe: (item: T) => string, duracaoMs: number): ItemComSaida<T>[] {
  const [, redesenhar] = useReducer((versao: number) => versao + 1, 0);
  const anteriores = useRef<{ chave: string; item: T }[]>([]);
  const saindo = useRef(new Map<string, ItemSaindo<T>>());
  const iniciais = useRef<Set<string> | null>(null);
  const temporizadores = useRef(new Map<string, number>());

  const atuais = itens.map((item) => ({ chave: chaveDe(item), item }));
  const chavesAtuais = new Set(atuais.map(({ chave }) => chave));
  if (iniciais.current === null) iniciais.current = chavesAtuais;

  anteriores.current.forEach(({ chave, item }, posicao) => {
    if (!chavesAtuais.has(chave) && !saindo.current.has(chave)) saindo.current.set(chave, { item, posicao });
  });
  for (const chave of chavesAtuais) saindo.current.delete(chave);

  useEffect(() => {
    anteriores.current = atuais;
    for (const chave of saindo.current.keys()) {
      if (temporizadores.current.has(chave)) continue;
      const temporizador = window.setTimeout(() => {
        temporizadores.current.delete(chave);
        saindo.current.delete(chave);
        redesenhar();
      }, duracaoDaSaida(duracaoMs));
      temporizadores.current.set(chave, temporizador);
    }
    for (const [chave, temporizador] of temporizadores.current) {
      if (saindo.current.has(chave)) continue;
      window.clearTimeout(temporizador);
      temporizadores.current.delete(chave);
    }
  });

  useEffect(() => {
    const pendentes = temporizadores.current;
    return () => {
      for (const temporizador of pendentes.values()) window.clearTimeout(temporizador);
    };
  }, []);

  const resultado: ItemComSaida<T>[] = atuais.map(({ chave, item }) => ({
    chave,
    item,
    saindo: false,
    chegou: !iniciais.current?.has(chave),
  }));
  const ordenadosPelaPosicao = [...saindo.current.entries()].sort(([, a], [, b]) => a.posicao - b.posicao);
  for (const [chave, { item, posicao }] of ordenadosPelaPosicao) {
    resultado.splice(Math.min(posicao, resultado.length), 0, { chave, item, saindo: true, chegou: false });
  }
  return resultado;
}
