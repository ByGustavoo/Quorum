import { describe, expect, it } from 'vitest';
import { ajusteOpticoDoContador, rotuloDoSino, rotuloDosNovos, textoDoContador } from './avisos';

describe('sino de avisos', () => {
  it('diz no rótulo quantos avisos são novos', () => {
    expect(rotuloDoSino(0)).toBe('Avisos');
    expect(rotuloDoSino(1)).toBe('Avisos (1 novo)');
    expect(rotuloDoSino(3)).toBe('Avisos (3 novos)');
    expect(rotuloDoSino(140)).toBe('Avisos (140 novos)');
  });

  it('limita o contador a 99+', () => {
    expect(textoDoContador(7)).toBe('7');
    expect(textoDoContador(99)).toBe('99');
    expect(textoDoContador(100)).toBe('99+');
  });

  it('centra o número pela tinta', () => {
    expect(ajusteOpticoDoContador('1')).toBe('esquerda');
    expect(ajusteOpticoDoContador('12')).toBe('esquerda');
    expect(ajusteOpticoDoContador('99+')).toBe('direita');
    expect(ajusteOpticoDoContador('4')).toBeUndefined();
  });

  it('conta os novos no cabeçalho do painel', () => {
    expect(rotuloDosNovos(0)).toBe('Nenhum novo');
    expect(rotuloDosNovos(1)).toBe('1 novo');
    expect(rotuloDosNovos(5)).toBe('5 novos');
  });
});
