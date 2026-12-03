export function terminarComExclamacao(titulo: string): string {
  const semFinal = titulo.trimEnd().replace(/[.!]+$/, '');
  if (!semFinal || semFinal.endsWith('?')) return semFinal;
  return `${semFinal}!`;
}
