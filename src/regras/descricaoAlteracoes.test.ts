import { describe, expect, it } from 'vitest';
import type { OperacaoDTO } from '@/modelos/alteracoes';
import { notificacaoDaAlteracao } from './descricaoAlteracoes';

const criarUsuario: OperacaoDTO = {
  tipo: 'CRIAR_PAPEL',
  papel: 'leitura_financeiro',
  atributos: { login: true },
  limiteConexoes: null,
  validadeSenha: null,
  senha: null,
} as OperacaoDTO;

describe('notificacaoDaAlteracao', () => {
  it('separa o nome do usuário criado por dois-pontos', () => {
    expect(notificacaoDaAlteracao([criarUsuario])).toEqual({ titulo: 'Usuário criado: leitura_financeiro', descricao: undefined });
  });

  it('chama de grupo o papel criado sem login', () => {
    const grupo = { ...criarUsuario, papel: 'financeiro', atributos: { login: false } } as OperacaoDTO;
    expect(notificacaoDaAlteracao([grupo]).titulo).toBe('Grupo criado: financeiro');
  });

  it('põe as outras mudanças na descrição', () => {
    const participacao: OperacaoDTO = { tipo: 'CONCEDER_PARTICIPACAO', membro: 'leitura_financeiro', grupo: 'financeiro' } as OperacaoDTO;
    expect(notificacaoDaAlteracao([participacao, criarUsuario])).toEqual({
      titulo: 'Usuário criado: leitura_financeiro',
      descricao: 'E mais 1 mudança.',
    });
  });

  it('descreve na descrição o que o título resume', () => {
    const revogar: OperacaoDTO = {
      tipo: 'REVOGAR',
      alvo: { tipo: 'OBJETO', objeto: { esquema: 'public', nome: 'pedidos' } },
      beneficiario: 'relatorios',
      privilegios: ['SELECT'],
      colunas: null,
      soRepasse: false,
    } as unknown as OperacaoDTO;
    const { titulo, descricao } = notificacaoDaAlteracao([revogar]);
    expect(titulo).toBe('Privilégio revogado: relatorios');
    expect(descricao).toMatch(/^Revogou SELECT em .+ de relatorios\.$/);
  });

  it('nomeia o papel excluído sem repetir a frase', () => {
    const excluir: OperacaoDTO = {
      tipo: 'EXCLUIR_PAPEL',
      papel: 'antigo',
      herdeiro: null,
      removerPermissoes: true,
      encerrarSessoes: false,
    };
    expect(notificacaoDaAlteracao([excluir])).toEqual({ titulo: 'Papel excluído: antigo', descricao: undefined });
  });
});
