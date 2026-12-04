import { describe, expect, it } from 'vitest';
import { pontuarTituloDaNotificacao } from './tituloNotificacao';

describe('pontuarTituloDaNotificacao', () => {
  it('acrescenta a exclamação a um título sem nome', () => {
    expect(pontuarTituloDaNotificacao('Esta ação está protegida')).toBe('Esta ação está protegida!');
  });

  it('troca o ponto final pela exclamação', () => {
    expect(pontuarTituloDaNotificacao('Não foi possível sair.')).toBe('Não foi possível sair!');
  });

  it('não repete a exclamação', () => {
    expect(pontuarTituloDaNotificacao('Não foi possível excluir a conexão!')).toBe('Não foi possível excluir a conexão!');
  });

  it('deixa sem pontuação o título com um nome depois dos dois-pontos', () => {
    expect(pontuarTituloDaNotificacao('Conectado: Loja — produção')).toBe('Conectado: Loja — produção');
    expect(pontuarTituloDaNotificacao('Conexão excluída: Loja local!')).toBe('Conexão excluída: Loja local');
    expect(pontuarTituloDaNotificacao('Não foi possível conectar: Loja — produção.')).toBe('Não foi possível conectar: Loja — produção');
  });

  it('mantém uma pergunta como pergunta', () => {
    expect(pontuarTituloDaNotificacao('Descartar o que foi preenchido?')).toBe('Descartar o que foi preenchido?');
  });

  it('ignora espaços no fim', () => {
    expect(pontuarTituloDaNotificacao('Arquivo gerado  ')).toBe('Arquivo gerado!');
  });
});
