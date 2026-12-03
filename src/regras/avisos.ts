export const AVISOS_MAXIMO_NO_CONTADOR = 99;
export const ESPERA_MAXIMA_SAIDA_PAINEL_AVISOS_MS = 400;
export const ENTRADAS_ESCALONADAS_PAINEL_AVISOS = 6;

export type AjusteOpticoDoContador = 'esquerda' | 'direita';

export function rotuloDoSino(quantidade: number): string {
  if (quantidade === 0) return 'Avisos';
  return quantidade === 1 ? 'Avisos (1 novo)' : `Avisos (${quantidade} novos)`;
}

export function rotuloDosNovos(quantidade: number): string {
  if (quantidade === 0) return 'Nenhum novo';
  return quantidade === 1 ? '1 novo' : `${quantidade} novos`;
}

export function textoDoContador(quantidade: number): string {
  return quantidade > AVISOS_MAXIMO_NO_CONTADOR ? `${AVISOS_MAXIMO_NO_CONTADOR}+` : String(quantidade);
}

export function ajusteOpticoDoContador(texto: string): AjusteOpticoDoContador | undefined {
  if (texto.startsWith('1')) return 'esquerda';
  if (texto.endsWith('+')) return 'direita';
  return undefined;
}
