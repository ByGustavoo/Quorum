import { describe, expect, it } from 'vitest';
import { terminarComExclamacao } from './tituloNotificacao';

describe('terminarComExclamacao', () => {
  it('acrescenta a exclamação a um título sem pontuação', () => {
    expect(terminarComExclamacao('Esta ação está protegida')).toBe('Esta ação está protegida!');
  });

  it('troca o ponto final pela exclamação', () => {
    expect(terminarComExclamacao('Criado o usuário ana_silva.')).toBe('Criado o usuário ana_silva!');
  });

  it('não repete a exclamação', () => {
    expect(terminarComExclamacao('Conta excluída!')).toBe('Conta excluída!');
  });

  it('mantém uma pergunta como pergunta', () => {
    expect(terminarComExclamacao('Descartar o que foi preenchido?')).toBe('Descartar o que foi preenchido?');
  });

  it('ignora espaços no fim', () => {
    expect(terminarComExclamacao('Arquivo gerado  ')).toBe('Arquivo gerado!');
  });
});
