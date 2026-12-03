export type SenhaDaOperacaoDTO =
  | { tipo: 'VERIFICADOR'; valor: string }
  | { tipo: 'NENHUMA' }
  | { tipo: 'OCULTA' };
