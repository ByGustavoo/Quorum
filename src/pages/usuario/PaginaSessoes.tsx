import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { CopiarComandos } from '@/components/objeto/CopiarComandos';
import { Panorama } from '@/components/objeto/Panorama';
import { EsqueletoPontosDeAtencao, PontosDeAtencao } from '@/components/objeto/PontosDeAtencao';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { BarraFiltrosSessoes } from '@/components/usuario/BarraFiltrosSessoes';
import { CadeiasDeBloqueio } from '@/components/usuario/CadeiasDeBloqueio';
import { DetalheSessao } from '@/components/usuario/DetalheSessao';
import { EsqueletoResumoSessoes, ResumoSessoes } from '@/components/usuario/ResumoSessoes';
import { iconeDaSituacaoSessao } from '@/components/usuario/SeloSituacaoSessao';
import { EsqueletoSessoes, TabelaSessoes } from '@/components/usuario/TabelaSessoes';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { ConteudoAssincrono, EstadoVazio, Painel } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosSessoes } from '@/hooks/usuario/useFiltrosSessoes';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useVerHistorico } from '@/hooks/consulta/useVerHistorico';
import { useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import { useVerPlano } from '@/hooks/consulta/useVerPlano';
import type { FiltrosSessoes, SessaoDTO, SituacaoSessao } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useAlteracoes } from '@/providers/ProvedorAlteracoes';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import { termosDaBusca } from '@/constants/consulta/buscaConsultas';
import {
  PERIODO_DO_HISTORICO_DA_SESSAO,
  SEGUNDOS_ENTRE_ATUALIZACOES,
  bancoEfetivo,
  bancosDasSessoes,
  cadeiasDeBloqueio,
  contarPorSituacaoSessao,
  descreverFiltrosSessoes,
  direcaoInicialDaOrdenacaoSessoes,
  filtrarSessoes,
  loteDeComandosDasSessoes,
  noEscopo,
  papeisDasSessoes,
  pontosDeAtencaoSessoes,
  resumirSessoes,
  rotuloFiltroSituacaoSessao,
  semFiltrosSessoes,
  sugestoesDasSessoes,
  temFiltroAtivoSessoes,
  tomDaSituacaoSessao,
} from '@/constants/usuario/sessoes';
import type { AlvoDoPontoSessao, ContextoDasSessoes, PontoDeAtencaoSessao } from '@/constants/usuario/sessoes';
import { controlesDeOrdenacao } from '@/utils/ordenacao';
import { caminhos } from '@/routes/caminhos';
import { usuarioService } from '@/services';
import { pluralizar } from '@/utils/formatacao';
import { prefereMovimentoReduzido } from '@/utils/graficos';
import estilos from '@/pages/objeto/PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 8;
const DESCRICAO_DOS_PONTOS = 'O que merece um olhar agora, do mais urgente ao menos urgente';
const LINHAS_POR_FRASE_EM_ESPERA = [3, 1, 2, 1, 3];
const ERRO_AO_COPIAR = 'O navegador bloqueou a área de transferência. Abra cada sessão e copie o comando pelo detalhe.';

const textosDosAtalhos: Record<SituacaoSessao, [singular: string, plural: string]> = {
  BLOQUEANDO: ['bloqueando outras', 'bloqueando outras'],
  ESPERANDO_BLOQUEIO: ['esperando bloqueio', 'esperando bloqueio'],
  OCIOSA_EM_TRANSACAO: ['transação parada', 'transações paradas'],
  CONSULTA_LONGA: ['consulta longa', 'consultas longas'],
  TRANSACAO_LONGA: ['transação longa', 'transações longas'],
};

function pidDaSessao(sessao: SessaoDTO): number {
  return sessao.pid;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver as sessões abertas no servidor.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

function chaveDoPonto(ponto: PontoDeAtencaoSessao): string {
  if (ponto.alvo.tipo === 'SESSAO') return `${ponto.tipo}-${ponto.alvo.pid}`;
  if (ponto.alvo.tipo === 'PAPEL') return `${ponto.tipo}-${ponto.alvo.nome}`;
  return `${ponto.tipo}-filtro`;
}

function acaoDoPonto(ponto: PontoDeAtencaoSessao): { acao: string; rotulo: string } {
  if (ponto.alvo.tipo === 'FILTRO') {
    return {
      acao: 'Ver na lista',
      rotulo: `Filtrar a lista pelas sessões: ${rotuloFiltroSituacaoSessao[ponto.alvo.situacao].toLowerCase()}`,
    };
  }
  if (ponto.alvo.tipo === 'PAPEL') return { acao: 'Abrir papel', rotulo: `Abrir ${ponto.alvo.nome} em Papéis` };
  return { acao: 'Abrir', rotulo: `Abrir a sessão ${String(ponto.alvo.pid)}` };
}

function usePaginaVisivel(): boolean {
  const [visivel, setVisivel] = useState(() => document.visibilityState === 'visible');
  useEffect(() => {
    const atualizar = () => setVisivel(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', atualizar);
    return () => document.removeEventListener('visibilitychange', atualizar);
  }, []);
  return visivel;
}

export default function PaginaSessoes() {
  useTituloDocumento('Usuários e permissões: Sessões');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosSessoes(caminhos.usuariosSessoes);

  return (
    <>
      <CabecalhoPagina
        titulo="Sessões"
        descricao={
          conexao
            ? 'Quem está conectado ao servidor agora, o que cada sessão está fazendo e o que está travado.'
            : descreverSemConexao(situacao)
        }
      />
      {conexao ? (
        <ListaConectada
          key={conexao.id}
          banco={conexao.banco}
          filtros={filtros}
          mudarFiltros={mudarFiltros}
        />
      ) : (
        <PainelSemConexao />
      )}
    </>
  );
}

interface ListaConectadaProps {
  banco: string;
  filtros: FiltrosSessoes;
  mudarFiltros: (mudanca: Partial<FiltrosSessoes>) => void;
}

function useDadosDasSessoes(banco: ListaConectadaProps['banco'], filtros: ListaConectadaProps['filtros'], versao: number) {
  const lista = useDadosAssincronos((signal) => usuarioService.listarSessoes(signal), [versao]);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const sessoes = useMemo(() => lista.dados?.sessoes ?? [], [lista.dados]);
  const contexto = useMemo<ContextoDasSessoes>(
    () => ({
      geradoEm: lista.dados?.geradoEm ?? new Date().toISOString(),
      bancoDaConexao: lista.dados?.bancoDaConexao ?? banco,
    }),
    [lista.dados, banco],
  );
  const filtrados = useMemo(() => filtrarSessoes(sessoes, filtros, contexto), [sessoes, filtros, contexto]);
  const noEscopoDoFiltro = useMemo(
    () => sessoes.filter((sessao) => noEscopo(sessao, filtros, contexto)).length,
    [sessoes, filtros, contexto],
  );
  const pontos = useMemo(() => (lista.dados ? pontosDeAtencaoSessoes(lista.dados, contexto) : []), [lista.dados, contexto]);
  const cadeias = useMemo(() => cadeiasDeBloqueio(sessoes), [sessoes]);
  const sugestoes = useMemo(() => (lista.dados ? sugestoesDasSessoes(lista.dados) : []), [lista.dados]);
  const contagens = useMemo(() => contarPorSituacaoSessao(sessoes, contexto), [sessoes, contexto]);
  const bancos = useMemo(() => bancosDasSessoes(sessoes, contexto), [sessoes, contexto]);
  const papeis = useMemo(() => papeisDasSessoes(sessoes, filtros.papel), [sessoes, filtros.papel]);
  const lote = useMemo(
    () => (filtros.situacao === null ? null : loteDeComandosDasSessoes(filtrados, filtros.situacao, sessoes, contexto)),
    [filtros.situacao, filtrados, sessoes, contexto],
  );
  const termos = useMemo(() => termosDaBusca(filtros.busca), [filtros.busca]);
  const carregado = lista.dados !== null;

  return { lista, sessoes, contexto, filtrados, noEscopoDoFiltro, pontos, cadeias, sugestoes, contagens, bancos, papeis, lote, termos, carregado };
}

function ListaConectada({ banco, filtros, mudarFiltros }: ListaConectadaProps) {
  const irParaObjeto = useVerObjeto();
  const irParaOPlano = useVerPlano();
  const irParaOHistorico = useVerHistorico();
  const visivel = usePaginaVisivel();
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);

  const { versao } = useAlteracoes();
  const { lista, sessoes, contexto, filtrados, noEscopoDoFiltro, pontos, cadeias, sugestoes, contagens, bancos, papeis, lote, termos, carregado } = useDadosDasSessoes(banco, filtros, versao);
  const paginaAtual = usePaginaDaLista(filtrados, filtros.pagina, carregado, mudarFiltros);
  const item = useItemDaLista({
    todos: sessoes,
    filtrados,
    chave: pidDaSessao,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (pid) => `tr[data-pid="${pid}"] button`,
  });
  const atualizando = carregado && lista.carregando;
  const emPausa = item.aberto !== null || !visivel;

  const { recarregar } = lista;
  useEffect(() => {
    if (!filtros.automatica || emPausa || lista.carregando || lista.erro) return;
    const temporizador = window.setTimeout(recarregar, SEGUNDOS_ENTRE_ATUALIZACOES * 1000);
    return () => window.clearTimeout(temporizador);
  }, [filtros.automatica, emPausa, lista.carregando, lista.erro, lista.dados, recarregar]);

  const abrirPeloPid = (pid: number) => {
    const sessao = sessoes.find((candidata) => candidata.pid === pid);
    if (!sessao) return;
    item.abrir(sessao, item.origem);
    item.levarAPaginaDo(sessao);
  };

  const seguirPonto = (alvo: AlvoDoPontoSessao) => {
    if (alvo.tipo === 'SESSAO') {
      item.abrirPelaChave(alvo.pid, 'PAINEL');
      return;
    }
    if (alvo.tipo === 'PAPEL') {
      irParaObjeto.papel(alvo.nome);
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosSessoes(), banco: null, situacao: alvo.situacao });
    topo.current?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosSessoes());
  };

  const atalho = (situacao: SituacaoSessao): AtalhoDaLista => {
    const [singular, plural] = textosDosAtalhos[situacao];
    return {
      chave: situacao,
      icone: iconeDaSituacaoSessao[situacao],
      tom: tomDaSituacaoSessao(situacao),
      quantidade: contagens[situacao],
      texto: pluralizar(contagens[situacao], singular, plural),
      ativo: filtros.situacao === situacao,
      aoAlternar: () => mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao }),
    };
  };

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacaoSessoes);

  const controlesDoRetrato = {
    atualizando,
    automatica: filtros.automatica,
    emPausa,
    aoAtualizar: recarregar,
    aoAlternarAutomatica: (automatica: boolean) => mudarFiltros({ automatica }),
  };

  return (
    <div className={estilos.blocos}>
      {lista.dados ? (
        <ResumoSessoes lista={lista.dados} {...controlesDoRetrato} />
      ) : lista.carregando ? (
        <EsqueletoResumoSessoes {...controlesDoRetrato} />
      ) : null}

      {lista.dados === null && lista.carregando ? (
        <EsqueletoPontosDeAtencao descricao={DESCRICAO_DOS_PONTOS} linhasPorFrase={LINHAS_POR_FRASE_EM_ESPERA} />
      ) : null}
      {carregado && (cadeias.length > 0 || pontos.length > 0) ? (
        <Panorama
          figura={
            cadeias.length > 0 ? (
              <CadeiasDeBloqueio cadeias={cadeias} contexto={contexto} aoAbrir={(sessao) => item.abrir(sessao, 'PAINEL')} />
            ) : null
          }
          pontos={
            pontos.length > 0 ? (
              <PontosDeAtencao
                descricao={DESCRICAO_DOS_PONTOS}
                variante={cadeias.length > 0 ? 'lateral' : 'painel'}
                itens={pontos.map((ponto): ItemDeAtencao => {
                  const { acao, rotulo } = acaoDoPonto(ponto);
                  return {
                    chave: chaveDoPonto(ponto),
                    tom: ponto.tom,
                    icone:
                      ponto.tipo === 'SUGESTAO' ? iconeDaSituacaoSessao.OCIOSA_EM_TRANSACAO : iconeDaSituacaoSessao[ponto.tipo],
                    objeto: null,
                    titulo: ponto.titulo,
                    texto: ponto.texto,
                    acao,
                    rotuloDaAcao: rotulo,
                    aoSeguir: () => seguirPonto(ponto.alvo),
                  };
                })}
              />
            ) : null
          }
        />
      ) : null}

      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-sessoes" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-sessoes">
            Lista de sessões
          </h2>
          <BarraFiltrosSessoes
            busca={busca}
            filtros={filtros}
            banco={bancoEfetivo(filtros, contexto)}
            bancoDaConexao={contexto.bancoDaConexao}
            bancos={bancos}
            papeis={papeis}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={carregado ? resumirSessoes(noEscopoDoFiltro, filtrados.length, filtros) : ''}
            emEspera={lista.dados === null && lista.carregando}
            rotuloDosAtalhos="Sessões que pedem atenção"
            atalhos={[
              atalho('BLOQUEANDO'),
              atalho('ESPERANDO_BLOQUEIO'),
              atalho('OCIOSA_EM_TRANSACAO'),
              atalho('CONSULTA_LONGA'),
              atalho('TRANSACAO_LONGA'),
            ]}
            acao={lote ? <CopiarComandos key={lote.comandos.join(' ')} lote={lote} seFalhar={ERRO_AO_COPIAR} /> : null}
            mostrarLimpar={temFiltroAtivoSessoes(filtros) && filtrados.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={item.regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoSessoes linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
            tituloErro="Não foi possível carregar as sessões"
          >
            {() =>
              sessoes.length === 0 ? (
                <EstadoVazio
                  icone={Activity}
                  titulo="Nenhuma sessão no servidor"
                  descricao="As sessões aparecem aqui assim que alguém se conectar ao servidor."
                />
              ) : filtrados.length === 0 ? (
                <SemResultado titulo="Nenhuma sessão encontrada" descricao={`Nenhuma das sessões corresponde aos filtros (${descreverFiltrosSessoes(filtros, contexto).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <TabelaSessoes
                    sessoes={paginaAtual.itens}
                    todas={sessoes}
                    contexto={contexto}
                    termos={termos}
                    pidAberto={item.chaveAberta}
                    rolarAteAberta={item.origem === 'LISTA'}
                    aoAbrir={(sessao) => item.abrir(sessao, 'LISTA')}
                    {...ordenacaoDaTabela}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtrados.length}
                    rotulo="Páginas da lista de sessões"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalheSessao
        sessao={item.aberto}
        sessoes={sessoes}
        contexto={contexto}
        sugestoes={sugestoes}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtrados.length}
        aoPercorrer={item.percorrer}
        aoAbrirSessao={abrirPeloPid}
        aoAbrirPapel={irParaObjeto.papel}
        aoVerPlano={(consulta) => irParaOPlano(consulta)}
        aoVerHistorico={(consulta) => irParaOHistorico(consulta, PERIODO_DO_HISTORICO_DA_SESSAO)}
        aoFechar={item.fechar}
        focoAoFechar={item.linhaDoUltimoAberto}
      />
    </div>
  );
}
