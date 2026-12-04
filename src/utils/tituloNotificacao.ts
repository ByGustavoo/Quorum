const NOME_DEPOIS_DE_DOIS_PONTOS = /:\s+\S/;

export function pontuarTituloDaNotificacao(titulo: string): string {
  const semFinal = titulo.trimEnd().replace(/[.!]+$/, '');
  if (!semFinal || semFinal.endsWith('?') || NOME_DEPOIS_DE_DOIS_PONTOS.test(semFinal)) return semFinal;
  return `${semFinal}!`;
}
