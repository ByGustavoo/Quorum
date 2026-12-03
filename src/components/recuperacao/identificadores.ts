import type { CampoRecuperacao } from '@/constants/autenticacao/recuperacaoSenha';

export function idCampoRecuperacao(campo: CampoRecuperacao): string {
  return `recuperacao-${campo}`;
}

export function focarCampoRecuperacao(campo: CampoRecuperacao): void {
  document.getElementById(idCampoRecuperacao(campo))?.focus();
}
