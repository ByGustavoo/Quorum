import { useEffect, useMemo, useRef, useState } from 'react';
import { Clock, Play, ShieldAlert, UserPlus, UsersRound } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { CopiarComandos } from '@/components/objeto/CopiarComandos';
import { EsqueletoPontosDeAtencao, PontosDeAtencao } from '@/components/objeto/PontosDeAtencao';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { BarraFiltrosPapeis } from '@/components/usuario/BarraFiltrosPapeis';
import { BotaoDeAlteracao, PermissaoDasAlteracoes } from '@/components/usuario/BotaoDeAlteracao';
import { DetalhePapel } from '@/components/usuario/DetalhePapel';
import { EsqueletoMapaDosPapeis, MapaDosPapeis } from '@/components/usuario/MapaDosPapeis';
import { iconeDaSituacaoPapel } from '@/components/usuario/SeloSituacaoPapel';
import { EsqueletoPapeis, TabelaPapeis } from '@/components/usuario/TabelaPapeis';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { ConteudoAssincrono, Dica, EstadoVazio, Nota, Painel } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosPapeis } from '@/hooks/usuario/useFiltrosPapeis';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useObjetoDaChegada, useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import type { FiltrosPapeis, ObjetoDoPapelDTO, PapelDTO, SituacaoPapel } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useAlteracoes } from '@/providers/ProvedorAlteracoes';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import { capacidadeDasOperacoes, podeCriarPapeis } from '@/constants/usuario/capacidadeAlteracoes';
import type { Capacidade, ContextoDaCapacidade } from '@/constants/usuario/capacidadeAlteracoes';
import {
  contarPorSituacaoPapel,
  descreverFiltrosPapeis,
  direcaoInicialDaOrdenacaoPapeis,
  filtrarPapeis,
  loteDeComandosDosPapeis,
  operacoesDoLoteDosPapeis,
  pontosDeAtencaoPapeis,
  resumirPapeis,
  rotuloFiltroSituacaoPapel,
  semFiltrosPapeis,
  situacoesDoPapel,
  temFiltroAtivoPapeis,
  textoDaColetaDosPapeis,
  tomDaSituacaoPapel,
} from '@/constants/usuario/papeis';
import type { AlvoDoPontoPapel, ContextoDosPapeis, PontoDeAtencaoPapel } from '@/constants/usuario/papeis';
import { controlesDeOrdenacao } from '@/utils/ordenacao';
import { caminhos } from '@/routes/caminhos';
import { usuarioService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import { prefereMovimentoReduzido } from '@/utils/graficos';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from '@/pages/objeto/PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 8;
const DESCRICAO_DOS_PONTOS = 'Do mais urgente ao menos urgente';
const LINHAS_POR_FRASE_EM_ESPERA = [3, 2, 2, 2, 2, 2, 2];
const ERRO_AO_COPIAR = 'O navegador bloqueou a área de transferência. Abra cada papel e copie o comando pelo detalhe.';

const textosDosAtalhos: Record<SituacaoPapel, [singular: string, plural: string]> = {
  SUPERUSUARIO: ['superusuário', 'superusuários'],
  VALIDADE_DA_SENHA: ['senha vencida ou a vencer', 'senhas vencidas ou a vencer'],
  SENHA_MD5: ['senha em MD5', 'senhas em MD5'],
  PERTO_DO_LIMITE: ['perto do limite', 'perto do limite'],
  SEM_USO: ['sem uso em 30 dias', 'sem uso em 30 dias'],
  GRUPO_VAZIO: ['grupo vazio', 'grupos vazios'],
};

function nomeDoPapel(papel: PapelDTO): string {
  return papel.nome;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver os papéis que ele tem.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

function chaveDoPonto(ponto: PontoDeAtencaoPapel): string {
  return ponto.alvo.tipo === 'PAPEL' ? `${ponto.tipo}-${ponto.alvo.nome}` : `${ponto.tipo}-filtro`;
}

function acaoDoPonto(ponto: PontoDeAtencaoPapel): { acao: string; rotulo: string } {
  if (ponto.alvo.tipo === 'FILTRO') {
    return {
      acao: 'Ver na lista',
      rotulo: `Filtrar a lista pelos papéis: ${rotuloFiltroSituacaoPapel[ponto.alvo.situacao].toLowerCase()}`,
    };
  }
  return { acao: 'Abrir', rotulo: `Abrir ${ponto.papel ?? 'o papel'}` };
}

export default function PaginaPapeis() {
  useTituloDocumento('Usuários e permissões: Papéis');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosPapeis(caminhos.usuariosPapeis);
  const { abrir } = useAlteracoes();
  const [criacao, setCriacao] = useState<Capacidade | null>(null);

  return (
    <PermissaoDasAlteracoes.Provider value="BANCO_PAPEIS_ALTERAR">
      <CabecalhoPagina
        titulo="Papéis"
        descricao={
          conexao
            ? 'Os usuários e os grupos do banco, com o que cada um pode fazer, de quem participa, de que objetos é dono e quando foi usado.'
            : descreverSemConexao(situacao)
        }
        acoes={
          conexao ? (
            <BotaoDeAlteracao icone={UserPlus} capacidade={criacao} onClick={() => abrir({ tipo: 'NOVO_PAPEL' })}>
              Novo papel
            </BotaoDeAlteracao>
          ) : undefined
        }
      />
      {conexao ? (
        <ListaConectada
          key={conexao.id}
          filtros={filtros}
          mudarFiltros={mudarFiltros}
          aoCapacidadeDeCriar={setCriacao}
        />
      ) : (
        <PainelSemConexao />
      )}
    </PermissaoDasAlteracoes.Provider>
  );
}

interface ListaConectadaProps {
  filtros: FiltrosPapeis;
  mudarFiltros: (mudanca: Partial<FiltrosPapeis>) => void;
  aoCapacidadeDeCriar: (capacidade: Capacidade | null) => void;
}

function useDadosDosPapeis(filtros: ListaConectadaProps['filtros'], versao: number) {
  const lista = useDadosAssincronos((signal) => usuarioService.listarPapeis(signal), [versao]);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const papeis = useMemo(() => lista.dados?.papeis ?? [], [lista.dados]);
  const capacidade = useMemo<ContextoDaCapacidade | null>(
    () => (lista.dados ? { ator: lista.dados.papelDaConexao, papeis: lista.dados.papeis } : null),
    [lista.dados],
  );
  const contexto = useMemo<ContextoDosPapeis>(() => {
    const agora = new Date().toISOString();
    return {
      geradoEm: lista.dados?.geradoEm ?? agora,
      coletaDesde: lista.dados?.coletaDesde ?? agora,
      papelDaConexao: lista.dados?.papelDaConexao ?? null,
    };
  }, [lista.dados]);
  const filtrados = useMemo(() => filtrarPapeis(papeis, filtros, contexto), [papeis, filtros, contexto]);
  const pontos = useMemo(() => pontosDeAtencaoPapeis(papeis, contexto), [papeis, contexto]);
  const contagens = useMemo(() => contarPorSituacaoPapel(papeis, contexto), [papeis, contexto]);
  const lote = useMemo(
    () => (filtros.situacao === null ? null : loteDeComandosDosPapeis(filtrados, filtros.situacao, contexto)),
    [filtros.situacao, filtrados, contexto],
  );
  const operacoesDoLote = useMemo(
    () => (filtros.situacao === null ? null : operacoesDoLoteDosPapeis(filtrados, filtros.situacao, contexto)),
    [filtros.situacao, filtrados, contexto],
  );
  const carregado = lista.dados !== null;

  return { lista, papeis, capacidade, contexto, filtrados, pontos, contagens, lote, operacoesDoLote, carregado };
}

function ListaConectada({ filtros, mudarFiltros, aoCapacidadeDeCriar }: ListaConectadaProps) {
  const irParaObjeto = useVerObjeto();
  const chegada = useObjetoDaChegada();
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const { abrir: alterar, versao, ultima } = useAlteracoes();
  const { lista, papeis, capacidade, contexto, filtrados, pontos, contagens, lote, operacoesDoLote, carregado } = useDadosDosPapeis(filtros, versao);
  const paginaAtual = usePaginaDaLista(filtrados, filtros.pagina, carregado, mudarFiltros);
  const item = useItemDaLista({
    todos: papeis,
    filtrados,
    chave: nomeDoPapel,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (nome) => `tr[data-papel="${CSS.escape(nome)}"] button`,
    carregado,
    chegada,
  });
  const { trocarChave, fecharSe } = item;

  useEffect(() => {
    aoCapacidadeDeCriar(capacidade ? podeCriarPapeis(capacidade) : null);
  }, [capacidade, aoCapacidadeDeCriar]);

  useEffect(() => {
    if (!ultima) return;
    for (const operacao of ultima.operacoes) {
      if (operacao.tipo === 'RENOMEAR_PAPEL') trocarChave(operacao.papel, operacao.novoNome);
      if (operacao.tipo === 'EXCLUIR_PAPEL') fecharSe(operacao.papel);
    }
  }, [ultima]);

  const abrirPeloNome = (nome: string) => {
    const papel = papeis.find((candidato) => candidato.nome === nome);
    if (!papel) return;
    item.abrir(papel, item.origem);
    item.levarAPaginaDo(papel);
  };

  const abrirObjeto = (objeto: ObjetoDoPapelDTO) => {
    if (objeto.tipo === 'TABELA') irParaObjeto.tabela(objeto.id);
    else if (objeto.tipo === 'VISAO' || objeto.tipo === 'VISAO_MATERIALIZADA') irParaObjeto.visao(objeto.id);
    else irParaObjeto.funcao(objeto.id);
  };

  const seguirPonto = (alvo: AlvoDoPontoPapel) => {
    if (alvo.tipo === 'PAPEL') {
      item.abrirPelaChave(alvo.nome, 'PAINEL');
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosPapeis(), situacao: alvo.situacao });
    topo.current?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosPapeis());
  };

  const atalho = (situacao: SituacaoPapel): AtalhoDaLista => {
    const [singular, plural] = textosDosAtalhos[situacao];
    const daSituacao = papeis.filter((papel) => situacoesDoPapel(papel, contexto).includes(situacao));
    return {
      chave: situacao,
      icone: iconeDaSituacaoPapel[situacao],
      tom: daSituacao.some((papel) => tomDaSituacaoPapel(situacao, papel, contexto) === 'erro') ? 'erro' : 'aviso',
      quantidade: contagens[situacao],
      texto: pluralizar(contagens[situacao], singular, plural),
      ativo: filtros.situacao === situacao,
      aoAlternar: () => mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao }),
    };
  };

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacaoPapeis);

  const coleta = textoDaColetaDosPapeis(contexto);

  return (
    <div className={estilos.blocos}>
      {capacidade && !podeCriarPapeis(capacidade).permitido ? (
        <Nota tom="info" icone={ShieldAlert} titulo={`${capacidade.ator} só lê os papéis.`}>
          Ele não tem CREATEROLE nem é superusuário, então criar, alterar e excluir papéis por aqui fica bloqueado, como o
          PostgreSQL faria. Para administrar, conecte com um papel que tenha CREATEROLE ou com um superusuário, como postgres.
        </Nota>
      ) : null}

      {lista.dados === null && lista.carregando ? (
        <>
          <EsqueletoPontosDeAtencao
            descricao={DESCRICAO_DOS_PONTOS}
            linhasPorFrase={LINHAS_POR_FRASE_EM_ESPERA}
            variante="recolhida"
          />
          <EsqueletoMapaDosPapeis />
        </>
      ) : null}
      {carregado && pontos.length > 0 ? (
        <PontosDeAtencao
          descricao={DESCRICAO_DOS_PONTOS}
          variante="recolhida"
          itens={pontos.map((ponto): ItemDeAtencao => {
            const { acao, rotulo } = acaoDoPonto(ponto);
            return {
              chave: chaveDoPonto(ponto),
              tom: ponto.tom,
              icone: iconeDaSituacaoPapel[ponto.tipo],
              objeto: ponto.papel ? { esquema: null, nome: ponto.papel } : null,
              titulo: ponto.titulo,
              texto: ponto.texto,
              acao,
              rotuloDaAcao: rotulo,
              aoSeguir: () => seguirPonto(ponto.alvo),
            };
          })}
        />
      ) : null}
      {carregado && papeis.length > 0 ? (
        <MapaDosPapeis papeis={papeis} contexto={contexto} aoAbrir={(papel) => item.abrir(papel, 'PAINEL')} />
      ) : null}

      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-papeis" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-papeis">
            Lista de papéis
          </h2>
          <BarraFiltrosPapeis
            busca={busca}
            filtros={filtros}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={carregado ? resumirPapeis(papeis, filtrados.length, filtros) : ''}
            complemento={
              carregado && papeis.length > 0 ? (
                <Dica conteudo={coleta.completo}>
                  <p className={juntarClasses(estilos.coleta, coleta.incompleta && estilos.coletaIncompleta)}>
                    <Clock size={14} strokeWidth={2} aria-hidden="true" />
                    {coleta.incompleta ? coleta.completo : coleta.curto}
                  </p>
                </Dica>
              ) : null
            }
            emEspera={lista.dados === null && lista.carregando}
            rotuloDosAtalhos="Papéis que pedem atenção"
            atalhos={[
              atalho('SUPERUSUARIO'),
              atalho('VALIDADE_DA_SENHA'),
              atalho('SENHA_MD5'),
              atalho('PERTO_DO_LIMITE'),
              atalho('SEM_USO'),
              atalho('GRUPO_VAZIO'),
            ]}
            acao={
              lote ? (
                <>
                  <CopiarComandos key={lote.comandos.join(' ')} lote={lote} seFalhar={ERRO_AO_COPIAR} />
                  {operacoesDoLote ? (
                    <BotaoDeAlteracao
                      tamanho="sm"
                      icone={Play}
                      capacidade={capacidade ? capacidadeDasOperacoes(operacoesDoLote, capacidade) : null}
                      onClick={() => alterar({ tipo: 'OPERACOES', operacoes: operacoesDoLote, origem: 'LOTE' })}
                    >
                      {lote.comandos.length === 1 ? 'Executar' : `Executar os ${formatarNumero(lote.comandos.length)}`}
                    </BotaoDeAlteracao>
                  ) : null}
                </>
              ) : null
            }
            mostrarLimpar={temFiltroAtivoPapeis(filtros) && filtrados.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={item.regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoPapeis linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
            tituloErro="Não foi possível carregar os papéis"
          >
            {() =>
              papeis.length === 0 ? (
                <EstadoVazio
                  icone={UsersRound}
                  titulo="O banco não tem papéis"
                  descricao="Os usuários e os grupos aparecem aqui assim que o servidor tiver ao menos um fora dos papéis predefinidos do PostgreSQL."
                />
              ) : filtrados.length === 0 ? (
                <SemResultado titulo="Nenhum papel encontrado" descricao={`Nenhum dos ${formatarNumero(papeis.length)} papéis corresponde aos filtros (${descreverFiltrosPapeis(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <TabelaPapeis
                    papeis={paginaAtual.itens}
                    contexto={contexto}
                    nomeAberto={item.chaveAberta}
                    rolarAteAberto={item.origem === 'LISTA'}
                    aoAbrir={(papel) => item.abrir(papel, 'LISTA')}
                    {...ordenacaoDaTabela}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtrados.length}
                    rotulo="Páginas da lista de papéis"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalhePapel
        papel={item.aberto}
        papeis={papeis}
        contexto={contexto}
        limiteOciosoDoServidor={lista.dados?.limiteOciosoEmTransacao ?? null}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtrados.length}
        aoPercorrer={item.percorrer}
        aoAbrirPapel={abrirPeloNome}
        aoAbrirObjeto={abrirObjeto}
        aoVerSessoes={(papel) => irParaObjeto.sessoesDoPapel(papel.nome, papel.replicacao)}
        aoVerPermissoes={(papel) => irParaObjeto.permissoesDoPapel(papel.nome)}
        aoFechar={item.fechar}
        focoAoFechar={item.linhaDoUltimoAberto}
        aoAlterar={alterar}
        capacidade={capacidade}
      />
    </div>
  );
}
