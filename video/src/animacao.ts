import type { CSSProperties } from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { PASSOS_POR_SEGUNDO, SOBREPOSICAO } from './linhaDoTempo';

export const curvaSaida = Easing.bezier(0.22, 1, 0.36, 1);
export const curvaEntradaSaida = Easing.bezier(0.65, 0, 0.35, 1);

export function usePasso(): number {
  const quadro = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (quadro * PASSOS_POR_SEGUNDO) / fps;
}

export function progresso(passo: number, inicio: number, duracao: number, curva = curvaSaida): number {
  return interpolate(passo, [inicio, inicio + duracao], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: curva,
  });
}

const LIMIAR_REPOUSO = 0.001;
const LIMITE_MOLA = 42;

export function mola(passo: number, inicio: number, rigidez = 140, amortecimento = 16): number {
  if (passo <= inicio) return 0;
  if (passo - inicio >= LIMITE_MOLA) return 1;
  const valor = spring({
    frame: passo - inicio,
    fps: PASSOS_POR_SEGUNDO,
    config: { stiffness: rigidez, damping: amortecimento, mass: 1 },
  });
  const velocidade = spring({
    frame: passo - inicio + 0.5,
    fps: PASSOS_POR_SEGUNDO,
    config: { stiffness: rigidez, damping: amortecimento, mass: 1 },
  });
  return Math.abs(1 - valor) < LIMIAR_REPOUSO && Math.abs(velocidade - valor) < LIMIAR_REPOUSO / 4 ? 1 : valor;
}

export function assentar(passo: number, inicio: number, rigidez = 140, amortecimento = 16): number {
  const valor = mola(passo, inicio, rigidez, amortecimento);
  return valor === 1 || passo > inicio + 60 ? 1 : valor;
}

export const curvaChegada = Easing.bezier(0.16, 1, 0.3, 1);

export function chegada(passo: number, inicio: number, duracao = 32): number {
  return progresso(passo, inicio, duracao, curvaChegada);
}

export function misturar(de: number, para: number, t: number): number {
  return de + (para - de) * t;
}

export function pulso(passo: number, inicio: number, duracao: number): number {
  return Math.sin(Math.PI * progresso(passo, inicio, duracao, (t) => t));
}

export function contar(passo: number, inicio: number, duracao: number, valor: number): number {
  return interpolate(passo, [inicio, inicio + duracao], [0, valor], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: (t) => 1 - (1 - t) ** 3,
  });
}

export function pressao(passo: number, clique: number): number {
  if (passo < clique || passo > clique + 6) return 1;
  return 1 - 0.06 * Math.sin((Math.PI * (passo - clique)) / 6);
}

export function entradaItem(passo: number, inicio: number, distancia = 14): CSSProperties {
  const t = progresso(passo, inicio, 14);
  return { opacity: t, transform: `translateY(${misturar(distancia, 0, t)}px)` };
}

const ATRASO_ENTRADA_CENA = SOBREPOSICAO * 0.45;
const DURACAO_SAIDA_CENA = SOBREPOSICAO * 0.55;
const curvaSaidaCena = Easing.bezier(0.4, 0, 0.9, 0.4);

export function estiloTransicaoCena(passo: number, duracao: number, comSaida = true): CSSProperties {
  const entrada = progresso(passo, ATRASO_ENTRADA_CENA, SOBREPOSICAO + 4 - ATRASO_ENTRADA_CENA, curvaChegada);
  const saida = comSaida ? progresso(passo, duracao - SOBREPOSICAO, DURACAO_SAIDA_CENA, curvaSaidaCena) : 0;
  if (entrada >= 1 && saida <= 0) return {};
  const escala = 0.985 + 0.015 * entrada + 0.025 * saida;
  const desfoque = (1 - entrada) * 6 + saida * 9;
  const deslocamento = (1 - entrada) * 12 - saida * 10;
  return {
    opacity: entrada * (1 - saida),
    transform: `translateY(${deslocamento}px) scale(${escala})`,
    filter: desfoque > 0.05 ? `blur(${desfoque}px)` : undefined,
  };
}
