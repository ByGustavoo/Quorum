import type { DirecaoOrdenacao } from '@/types';

export const ORDEM_ALFABETICA = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

export const compararTextos = new Intl.Collator('pt-BR').compare;

type Comparador<T> = (a: T, b: T) => number;

interface OrdemPelaChave<T> {
  porNome: Comparador<T>;
  chave: ((item: T) => number | null) | null;
  desempate?: Comparador<T>;
}

export function ordenarPelaChave<T>(
  itens: readonly T[],
  direcao: DirecaoOrdenacao,
  { porNome, chave, desempate = porNome }: OrdemPelaChave<T>,
): T[] {
  const sinal = direcao === 'ASC' ? 1 : -1;
  return [...itens].sort((a, b) => {
    if (!chave) return sinal * porNome(a, b);
    const chaveA = chave(a);
    const chaveB = chave(b);
    if (chaveA === null || chaveB === null) {
      if (chaveA !== chaveB) return chaveA === null ? 1 : -1;
      return porNome(a, b);
    }
    if (chaveA !== chaveB) return chaveA < chaveB ? -sinal : sinal;
    return desempate(a, b);
  });
}

interface OrdemDaLista<O extends string> {
  ordenacao: O;
  direcao: DirecaoOrdenacao;
}

export function alternarOrdenacaoDaLista<O extends string>(
  atual: OrdemDaLista<O>,
  ordenacao: O,
  direcaoInicial: Record<O, DirecaoOrdenacao>,
): OrdemDaLista<O> {
  if (atual.ordenacao !== ordenacao) return { ordenacao, direcao: direcaoInicial[ordenacao] };
  return { ordenacao, direcao: atual.direcao === 'DESC' ? 'ASC' : 'DESC' };
}

export function controlesDeOrdenacao<O extends string>(
  atual: OrdemDaLista<O>,
  mudar: (ordem: OrdemDaLista<O>) => void,
  direcaoInicial: Record<O, DirecaoOrdenacao>,
) {
  return {
    ordenacao: atual.ordenacao,
    direcao: atual.direcao,
    aoAlternarOrdenacao: (ordenacao: O) => mudar(alternarOrdenacaoDaLista(atual, ordenacao, direcaoInicial)),
    aoEscolherOrdenacao: (ordenacao: O) => mudar({ ordenacao, direcao: direcaoInicial[ordenacao] }),
  };
}
