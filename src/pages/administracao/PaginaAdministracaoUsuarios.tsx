import { useMemo, useRef, useState } from 'react';
import { Clock, LockKeyhole, MailWarning, SearchX, UserPlus, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarraFiltrosContas } from '@/components/administracao/BarraFiltrosContas';
import { DetalheConta } from '@/components/administracao/DetalheConta';
import { ModalConta } from '@/components/administracao/ModalConta';
import type { ModoDaConta } from '@/components/administracao/ModalConta';
import { ModalExclusaoConta } from '@/components/administracao/ModalExclusaoConta';
import { PerfisDasContas } from '@/components/administracao/PerfisDasContas';
import { EsqueletoContas, TabelaContas } from '@/components/administracao/TabelaContas';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { Botao, ConteudoAssincrono, EstadoVazio, Painel } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosGuardados } from '@/hooks/useFiltrosGuardados';
import { usePermissao } from '@/hooks/usePermissao';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import type { ContaDTO, FiltroSituacaoConta, FiltrosContas } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import {
  DIAS_SEM_ACESSO,
  aplicarMudancaContas,
  contarAtencao,
  descreverFiltrosContas,
  filtrarContas,
  lerFiltrosContas,
  resumirContas,
  semFiltrosContas,
  temFiltroAtivoContas,
} from '@/constants/administracao/contas';
import type { SentidoDoPasso } from '@/constants/consulta/filtrosConsultas';
import { paginaDaPosicao } from '@/utils/paginacaoLocal';
import { caminhos } from '@/routes/caminhos';
import { administracaoService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import estilos from '@/pages/objeto/PaginaObjetos.module.css';
import proprios from './PaginaAdministracaoUsuarios.module.css';

const LINHAS_DO_ESQUELETO = 5;

type Formulario = { modo: ModoDaConta; geracao: number } | null;

type AtencaoDasContas = ReturnType<typeof contarAtencao>;

function atalhosDasContas(
  atencao: AtencaoDasContas,
  ativa: FiltroSituacaoConta | null,
  aoAlternar: (situacao: FiltroSituacaoConta) => void,
): AtalhoDaLista[] {
  return [
    {
      chave: 'BLOQUEADA',
      icone: LockKeyhole,
      tom: 'erro',
      quantidade: atencao.bloqueadas,
      texto: pluralizar(atencao.bloqueadas, 'bloqueada', 'bloqueadas'),
      ativo: ativa === 'BLOQUEADA',
      aoAlternar: () => aoAlternar('BLOQUEADA'),
    },
    {
      chave: 'CONVITE_EXPIRADO',
      icone: MailWarning,
      tom: 'aviso',
      quantidade: atencao.convitesExpirados,
      texto: pluralizar(atencao.convitesExpirados, 'convite expirado', 'convites expirados'),
      ativo: ativa === 'CONVITE_EXPIRADO',
      aoAlternar: () => aoAlternar('CONVITE_EXPIRADO'),
    },
    {
      chave: 'SEM_ACESSO_RECENTE',
      icone: Clock,
      tom: 'aviso',
      quantidade: atencao.semAcesso,
      texto: `sem acesso há ${DIAS_SEM_ACESSO} dias`,
      ativo: ativa === 'SEM_ACESSO_RECENTE',
      aoAlternar: () => aoAlternar('SEM_ACESSO_RECENTE'),
    },
  ];
}

function useModaisDaConta() {
  const [formulario, setFormulario] = useState<Formulario>(null);
  const [formularioAberto, setFormularioAberto] = useState(false);
  const [excluindo, setExcluindo] = useState<ContaDTO | null>(null);
  const [exclusaoAberta, setExclusaoAberta] = useState(false);

  const abrirFormulario = (modo: ModoDaConta) => {
    setFormulario((atual) => ({ modo, geracao: (atual?.geracao ?? 0) + 1 }));
    setFormularioAberto(true);
  };

  const abrirExclusao = (conta: ContaDTO) => {
    setExcluindo(conta);
    setExclusaoAberta(true);
  };

  return {
    formulario,
    formularioAberto,
    abrirFormulario,
    fecharFormulario: () => setFormularioAberto(false),
    excluindo,
    exclusaoAberta,
    abrirExclusao,
    fecharExclusao: () => setExclusaoAberta(false),
  };
}

export default function PaginaAdministracaoUsuarios() {
  useTituloDocumento('Administração: Usuários');
  const { usuario, atualizarUsuario } = useAutenticacao();
  const notificacoes = useNotificacoes();
  const navegar = useNavigate();
  const podeVerAuditoria = usePermissao('ADMIN_AUDITORIA');
  const { filtros, mudarFiltros } = useFiltrosGuardados<FiltrosContas>(
    caminhos.administracaoUsuarios,
    'contas',
    lerFiltrosContas,
    aplicarMudancaContas,
  );
  const regiao = useRef<HTMLDivElement>(null);
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const [idAberta, setIdAberta] = useState<string | null>(null);
  const [rolarAteAberta, setRolarAteAberta] = useState(true);
  const modais = useModaisDaConta();
  const { formulario, excluindo, abrirFormulario } = modais;

  const lista = useDadosAssincronos((signal) => administracaoService.listarContas(signal), []);
  const contas = useMemo(() => lista.dados?.contas ?? [], [lista.dados]);
  const agora = useMemo(() => new Date(lista.dados?.geradoEm ?? Date.now()), [lista.dados]);
  const filtradas = useMemo(() => filtrarContas(contas, filtros, agora), [contas, filtros, agora]);
  const atencao = useMemo(() => contarAtencao(contas, agora), [contas, agora]);
  const carregado = lista.dados !== null;
  const paginaAtual = usePaginaDaLista(filtradas, filtros.pagina, carregado, mudarFiltros);
  const aberta = idAberta === null ? null : (contas.find((conta) => conta.id === idAberta) ?? null);
  const indiceAberto = aberta ? filtradas.indexOf(aberta) : -1;
  const simulada = usuario?.simulado ?? false;
  const ator = usuario ? { id: usuario.id, permissoes: usuario.permissoes } : { id: '', permissoes: [] };

  const abrir = (conta: ContaDTO, rolar: boolean) => {
    setRolarAteAberta(rolar);
    setIdAberta(conta.id);
    const posicao = filtradas.indexOf(conta);
    if (posicao >= 0 && paginaDaPosicao(posicao) !== paginaAtual.pagina) mudarFiltros({ pagina: paginaDaPosicao(posicao) });
  };

  const percorrer = (sentido: SentidoDoPasso) => {
    const vizinha = filtradas[indiceAberto + sentido];
    if (indiceAberto < 0 || !vizinha) return;
    abrir(vizinha, true);
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosContas());
  };

  const alternarSituacao = (situacao: FiltroSituacaoConta) =>
    mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao });

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const atualizar = (conta: ContaDTO) => {
    lista.recarregar();
    if (conta.id === usuario?.id) void atualizarUsuario();
  };

  const aoSalvarConta = (conta: ContaDTO) => {
    const nova = formulario?.modo.tipo === 'NOVA';
    modais.fecharFormulario();
    atualizar(conta);
    if (nova) {
      notificacoes.sucesso(
        `Conta criada: ${conta.nome}!`,
        conta.convite ? `O convite foi para ${conta.email} e vale por 7 dias.` : 'Ela fica desativada até alguém ativá-la.',
      );
      setRolarAteAberta(true);
      setIdAberta(conta.id);
    } else {
      notificacoes.sucesso(`Dados da conta salvos: ${conta.nome}!`, conta.email);
    }
  };

  const aoExcluirConta = (conta: ContaDTO) => {
    modais.fecharExclusao();
    setIdAberta(null);
    lista.recarregar();
    notificacoes.sucesso(`Conta excluída: ${conta.nome}!`, 'O que ela fez continua na auditoria.');
  };

  const verAtividade = (conta: ContaDTO) =>
    navegar(caminhos.administracaoAuditoria, { state: { auditoria: { conta: conta.id } } });

  const linhaDaAberta = () =>
    idAberta === null ? null : (regiao.current?.querySelector<HTMLElement>(`tr[data-conta="${CSS.escape(idAberta)}"] button`) ?? null);

  return (
    <>
      <CabecalhoPagina
        titulo="Usuários"
        descricao="As contas que entram no Quorum: quem são, o perfil, o que cada uma pode fazer e quando entrou pela última vez."
        acoes={
          <Botao icone={UserPlus} onClick={() => abrirFormulario({ tipo: 'NOVA' })} disabled={!carregado}>
            Novo usuário
          </Botao>
        }
      />

      <div className={estilos.blocos}>
        <div className={proprios.conteiner}>
          <div className={proprios.diretorio}>
            <Painel espacamento="nenhum" aria-labelledby="titulo-lista-contas" aria-busy={lista.carregando}>
              <div className={estilos.topo} ref={topo}>
                <h2 className="visualmente-oculto" id="titulo-lista-contas">
                  Lista de usuários
                </h2>
                <BarraFiltrosContas
                  busca={busca}
                  filtros={filtros}
                  aoDigitarBusca={setBusca}
                  aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
                  aoMudar={mudarFiltros}
                />
                <ResumoDaLista
                  contagem={carregado ? resumirContas(contas.length, filtradas.length, filtros) : ''}
                  emEspera={lista.dados === null && lista.carregando}
                  rotuloDosAtalhos="Contas que pedem atenção"
                  atalhos={atalhosDasContas(atencao, filtros.situacao, alternarSituacao)}
                  mostrarLimpar={temFiltroAtivoContas(filtros) && filtradas.length > 0}
                  aoLimpar={limparFiltros}
                />
              </div>

              <div ref={regiao}>
                <ConteudoAssincrono
                  resultado={lista}
                  esqueleto={<EsqueletoContas linhas={LINHAS_DO_ESQUELETO} />}
                  tituloErro="Não foi possível carregar os usuários"
                >
                  {(dados) =>
                    filtradas.length === 0 ? (
                      <EstadoVazio
                        icone={contas.length === 0 ? UsersRound : SearchX}
                        titulo="Nenhum usuário encontrado"
                        descricao={`Nenhuma das ${formatarNumero(contas.length)} contas corresponde aos filtros (${descreverFiltrosContas(filtros).join(', ')}).`}
                        acao={
                          <Botao variante="secundario" onClick={limparFiltros}>
                            Limpar filtros
                          </Botao>
                        }
                      />
                    ) : (
                      <>
                        <TabelaContas
                          contas={paginaAtual.itens}
                          geradoEm={dados.geradoEm}
                          contaAtual={dados.contaAtual}
                          idAberta={idAberta}
                          rolarAteAberta={rolarAteAberta}
                          aoAbrir={(conta) => abrir(conta, false)}
                        />
                        <PaginacaoDaLista
                          pagina={paginaAtual}
                          total={filtradas.length}
                          rotulo="Páginas da lista de usuários"
                          aoMudar={mudarPagina}
                          className={estilos.paginacao}
                        />
                      </>
                    )
                  }
                </ConteudoAssincrono>
              </div>
            </Painel>
            <PerfisDasContas
              contas={contas}
              perfilAtivo={filtros.perfil}
              aoAlternar={(perfil) => mudarFiltros({ perfil: filtros.perfil === perfil ? null : perfil })}
            />
          </div>
        </div>
      </div>

      <DetalheConta
        conta={aberta}
        contas={contas}
        ator={ator}
        geradoEm={lista.dados?.geradoEm ?? new Date().toISOString()}
        simulada={simulada}
        posicao={indiceAberto >= 0 ? indiceAberto + 1 : null}
        total={filtradas.length}
        podeVerAuditoria={podeVerAuditoria}
        aoPercorrer={percorrer}
        aoFechar={() => setIdAberta(null)}
        focoAoFechar={linhaDaAberta}
        aoEditar={(conta) => abrirFormulario({ tipo: 'EDITAR', conta })}
        aoExcluir={modais.abrirExclusao}
        aoVerAtividade={verAtividade}
        aoAtualizar={atualizar}
      />

      {formulario ? (
        <ModalConta
          key={formulario.geracao}
          modo={formulario.modo}
          aberto={modais.formularioAberto}
          ator={ator}
          contas={contas}
          aoFechar={modais.fecharFormulario}
          aoSalvar={aoSalvarConta}
        />
      ) : null}

      {excluindo ? (
        <ModalExclusaoConta
          key={excluindo.id}
          conta={excluindo}
          aberto={modais.exclusaoAberta}
          aoFechar={modais.fecharExclusao}
          aoExcluir={aoExcluirConta}
        />
      ) : null}
    </>
  );
}
