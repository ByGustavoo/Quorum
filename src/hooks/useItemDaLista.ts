import { useCallback, useEffect, useRef, useState } from 'react';
import type { SentidoDoPasso } from '@/constants/consulta/filtrosConsultas';
import { paginaDaPosicao } from '@/utils/paginacaoLocal';

type OrigemDoItem = 'LISTA' | 'PAINEL' | 'CHEGADA';

interface OpcoesDoItem<T, K extends string | number> {
  todos: T[];
  filtrados: T[];
  chave: (item: T) => K;
  paginaAtual: number;
  mudarFiltros: (mudanca: { pagina?: number }) => void;
  seletorDaLinha: (chave: K) => string;
  carregado?: boolean;
  chegada?: K | null;
  extrasDaChegada?: Record<string, unknown>;
}

export function useItemDaLista<T, K extends string | number>({
  todos,
  filtrados,
  chave,
  paginaAtual,
  mudarFiltros,
  seletorDaLinha,
  carregado = false,
  chegada = null,
  extrasDaChegada,
}: OpcoesDoItem<T, K>) {
  const regiao = useRef<HTMLDivElement>(null);
  const ultimoAberto = useRef<K | null>(null);
  const [chaveAberta, setChaveAberta] = useState<K | null>(null);
  const [origem, setOrigem] = useState<OrigemDoItem>('LISTA');
  const chegadaAtendida = useRef(false);

  const aberto = chaveAberta === null ? null : (todos.find((item) => chave(item) === chaveAberta) ?? null);
  const posicao = chaveAberta === null ? -1 : filtrados.findIndex((item) => chave(item) === chaveAberta);

  const abrirPelaChave = useCallback((alvo: K, deOnde: OrigemDoItem) => {
    ultimoAberto.current = alvo;
    setOrigem(deOnde);
    setChaveAberta(alvo);
  }, []);

  const abrir = (item: T, deOnde: OrigemDoItem) => abrirPelaChave(chave(item), deOnde);

  useEffect(() => {
    if (chegada === null || chegadaAtendida.current || !carregado) return;
    chegadaAtendida.current = true;
    const alvo = todos.find((item) => chave(item) === chegada);
    const posicaoDoAlvo = alvo ? filtrados.indexOf(alvo) : -1;
    if (alvo) abrirPelaChave(chegada, 'CHEGADA');
    mudarFiltros(posicaoDoAlvo >= 0 ? { pagina: paginaDaPosicao(posicaoDoAlvo), ...extrasDaChegada } : {});
  }, [chegada, carregado, todos, filtrados, chave, abrirPelaChave, mudarFiltros, extrasDaChegada]);

  const fechar = () => setChaveAberta(null);

  const fecharSe = (alvo: K) => setChaveAberta((atual) => (atual === alvo ? null : atual));

  const levarAPaginaDo = (item: T) => {
    const alvo = filtrados.indexOf(item);
    if (alvo >= 0 && paginaDaPosicao(alvo) !== paginaAtual) mudarFiltros({ pagina: paginaDaPosicao(alvo) });
  };

  const percorrer = (sentido: SentidoDoPasso) => {
    const destino = posicao + sentido;
    const vizinho = filtrados[destino];
    if (posicao < 0 || !vizinho) return;
    abrir(vizinho, origem);
    const pagina = paginaDaPosicao(destino);
    if (pagina !== paginaAtual) mudarFiltros({ pagina });
  };

  const trocarChave = (de: K, para: K) => {
    if (ultimoAberto.current === de) ultimoAberto.current = para;
    setChaveAberta((atual) => (atual === de ? para : atual));
  };

  const linhaDoUltimoAberto = () => {
    const ultimo = ultimoAberto.current;
    if (ultimo === null || origem === 'PAINEL') return null;
    return regiao.current?.querySelector<HTMLElement>(seletorDaLinha(ultimo)) ?? null;
  };

  return {
    regiao,
    aberto,
    chaveAberta,
    origem,
    posicao,
    abrir,
    abrirPelaChave,
    fechar,
    fecharSe,
    percorrer,
    levarAPaginaDo,
    trocarChave,
    linhaDoUltimoAberto,
  };
}
