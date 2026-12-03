import { useCallback, useState } from 'react';
import { ehCancelamento } from '@/api/ErroApi';
import type { ConexaoSalvaDTO, EdicaoConexaoDTO, TesteConexaoDTO } from '@/types';
import { useTentativaCancelavel } from '@/hooks/useTentativaCancelavel';
import { errosDaFalha, interpretarFalhaConexao } from '@/constants/conexao/falhaConexao';
import type { FalhaConexao } from '@/constants/conexao/falhaConexao';
import { CAMPOS_CONEXAO_INICIAIS, montarCredenciais, primeiroCampoComErro, validarCampo, validarConexao } from '@/constants/conexao/validacaoConexao';
import type { CampoConexao, CamposConexao, ErrosConexao } from '@/constants/conexao/validacaoConexao';
import { conexaoService } from '@/services';

type OperacaoConexaoSalva = 'TESTAR' | 'SALVAR';

type Fase =
  | { tipo: 'INICIAL' }
  | { tipo: 'ENVIANDO'; operacao: OperacaoConexaoSalva }
  | { tipo: 'ERRO'; operacao: OperacaoConexaoSalva; falha: FalhaConexao };

const INICIAL: Fase = { tipo: 'INICIAL' };

interface OpcoesDoFormulario {
  conexao: ConexaoSalvaDTO | null;
  aoSalvar: (salva: ConexaoSalvaDTO) => void;
  aoEncontrarCampoInvalido: (campo: CampoConexao) => void;
}

function camposDaConexao(conexao: ConexaoSalvaDTO | null): CamposConexao {
  if (!conexao) return CAMPOS_CONEXAO_INICIAIS;
  return { nome: conexao.nome, host: conexao.host, porta: String(conexao.porta), banco: conexao.banco, usuario: conexao.usuario, senha: '' };
}

export function useFormularioConexaoSalva({ conexao, aoSalvar, aoEncontrarCampoInvalido }: OpcoesDoFormulario) {
  const [campos, setCampos] = useState<CamposConexao>(() => camposDaConexao(conexao));
  const [erros, setErros] = useState<ErrosConexao>({});
  const [fase, setFase] = useState<Fase>(INICIAL);
  const [teste, setTeste] = useState<TesteConexaoDTO | null>(null);
  const { iniciar, cancelar } = useTentativaCancelavel();
  const editando = conexao !== null;

  const validarUm = useCallback(
    (campo: CampoConexao, valor: string) => (campo === 'senha' && editando && !valor ? undefined : validarCampo(campo, valor)),
    [editando],
  );

  const alterarCampo = useCallback(
    (campo: CampoConexao, valor: string) => {
      setCampos((anteriores) => ({ ...anteriores, [campo]: valor }));
      setErros((anteriores) => (anteriores[campo] ? { ...anteriores, [campo]: validarUm(campo, valor) } : anteriores));
      setTeste(null);
    },
    [validarUm],
  );

  const validarAoSair = useCallback(
    (campo: CampoConexao, valor: string) => setErros((anteriores) => ({ ...anteriores, [campo]: validarUm(campo, valor) })),
    [validarUm],
  );

  const preencher = useCallback((novos: Partial<CamposConexao>) => {
    setCampos((anteriores) => ({ ...anteriores, ...novos }));
    setErros({});
    setTeste(null);
    setFase(INICIAL);
  }, []);

  const executar = useCallback(
    async (operacao: OperacaoConexaoSalva) => {
      const encontrados = validarConexao(campos);
      if (editando && !campos.senha) delete encontrados.senha;
      setErros(encontrados);
      const invalido = primeiroCampoComErro(encontrados);
      if (invalido) {
        setFase(INICIAL);
        aoEncontrarCampoInvalido(invalido);
        return;
      }

      const credenciais = montarCredenciais(campos);
      const edicao: EdicaoConexaoDTO = {
        nome: credenciais.nome,
        host: credenciais.host,
        porta: credenciais.porta,
        banco: credenciais.banco,
        usuario: credenciais.usuario,
        senha: credenciais.senha || null,
      };
      const tentativa = iniciar();
      setTeste(null);
      setFase({ tipo: 'ENVIANDO', operacao });

      try {
        if (operacao === 'TESTAR') {
          const resultado = conexao
            ? await conexaoService.testarConexaoSalva(conexao.id, edicao, tentativa.signal)
            : await conexaoService.testarConexao(credenciais, tentativa.signal);
          if (tentativa.signal.aborted) return;
          setTeste(resultado);
          setFase(INICIAL);
          return;
        }
        const salva = conexao
          ? await conexaoService.editarConexao(conexao.id, edicao, tentativa.signal)
          : await conexaoService.salvarConexao(credenciais, tentativa.signal);
        if (tentativa.signal.aborted) return;
        setCampos((anteriores) => ({ ...anteriores, senha: '' }));
        setFase(INICIAL);
        aoSalvar(salva);
      } catch (erro) {
        if (tentativa.signal.aborted || ehCancelamento(erro)) return;
        const falha = interpretarFalhaConexao(erro, credenciais);
        setErros(errosDaFalha(falha, erro));
        setFase({ tipo: 'ERRO', operacao, falha });
      }
    },
    [campos, conexao, editando, aoSalvar, aoEncontrarCampoInvalido],
  );

  const cancelarTentativa = useCallback(() => {
    cancelar();
    setFase(INICIAL);
  }, []);

  return {
    campos,
    erros,
    fase,
    teste,
    enviando: fase.tipo === 'ENVIANDO',
    alterarCampo,
    validarAoSair,
    preencher,
    salvar: () => executar('SALVAR'),
    testar: () => executar('TESTAR'),
    cancelarTentativa,
  };
}
