import { useEffect, useMemo, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Clock, SquareFunction, TriangleAlert } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { BarraFiltrosFuncoes } from '@/components/objeto/BarraFiltrosFuncoes';
import { CopiarComandos } from '@/components/objeto/CopiarComandos';
import { DetalheFuncao } from '@/components/objeto/DetalheFuncao';
import { PanoramaDaLista } from '@/components/objeto/Panorama';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { iconeDaSituacaoFuncao } from '@/components/objeto/SeloSituacaoFuncao';
import { EsqueletoFuncoes, TabelaFuncoes } from '@/components/objeto/TabelaFuncoes';
import { EsqueletoTempoDasFuncoes, TempoDasFuncoes } from '@/components/objeto/TempoDasFuncoes';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { ConteudoAssincrono, Dica, EstadoVazio, Nota, Painel } from '@/components/ui';
import { QuemAcessa } from '@/components/usuario/QuemAcessa';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosFuncoes } from '@/hooks/objeto/useFiltrosFuncoes';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useVerHistorico } from '@/hooks/consulta/useVerHistorico';
import { usePermissao } from '@/hooks/usePermissao';
import { usePermissoesSobDemanda } from '@/hooks/usuario/usePermissoesSobDemanda';
import { useObjetoDaChegada, useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import { useVerPlano } from '@/hooks/consulta/useVerPlano';
import type { FiltrosFuncoes, FuncaoDTO, SituacaoFuncao } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import {
  PERIODO_DAS_FUNCOES,
  contarPorSituacaoFuncao,
  descreverFiltrosFuncoes,
  direcaoInicialDaOrdenacaoFuncoes,
  esquemasDasFuncoes,
  filtrarFuncoes,
  idDaFuncao,
  linguagensDasFuncoes,
  loteDeComandosDasFuncoes,
  loteQueMedeAsFuncoes,
  pontosDeAtencaoFuncoes,
  resumirFuncoes,
  rotuloFiltroSituacaoFuncao,
  semFiltrosFuncoes,
  temFiltroAtivoFuncoes,
  textoDaColetaDasFuncoes,
  tomDaSituacaoFuncao,
} from '@/constants/objeto/funcoes';
import type { AlvoDoPontoFuncao, ContextoDasFuncoes, PontoDeAtencaoFuncao } from '@/constants/objeto/funcoes';
import { controlesDeOrdenacao } from '@/utils/ordenacao';
import { caminhos } from '@/routes/caminhos';
import { objetoService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import { prefereMovimentoReduzido } from '@/utils/graficos';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 8;
const DESCRICAO_DOS_PONTOS = 'Do mais urgente ao menos urgente';
const LINHAS_POR_FRASE_EM_ESPERA = [3, 3, 3];
const ERRO_AO_COPIAR = 'O navegador bloqueou a área de transferência. Abra cada função e copie o comando pelo detalhe.';

const textosDosAtalhos: Record<SituacaoFuncao, [singular: string, plural: string]> = {
  RISCO_DE_SEGURANCA: ['com risco de segurança', 'com risco de segurança'],
  PESADA: ['pesada', 'pesadas'],
  SEM_CHAMADAS: ['sem chamadas em 30 dias', 'sem chamadas em 30 dias'],
};

function idDoItem(funcao: FuncaoDTO): string {
  return funcao.id;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver as funções que ele tem.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

function chaveDoPonto(ponto: PontoDeAtencaoFuncao): string {
  return ponto.alvo.tipo === 'FUNCAO' ? `${ponto.tipo}-${ponto.alvo.id}` : `${ponto.tipo}-filtro`;
}

function acaoDoPonto(ponto: PontoDeAtencaoFuncao): { acao: string; rotulo: string } {
  if (ponto.alvo.tipo === 'FILTRO') {
    return {
      acao: 'Ver na lista',
      rotulo: `Filtrar a lista pelas funções: ${rotuloFiltroSituacaoFuncao[ponto.alvo.situacao].toLowerCase()}`,
    };
  }
  return { acao: 'Abrir', rotulo: `Abrir ${ponto.funcao ? idDaFuncao(ponto.funcao) : 'a função'}` };
}

export default function PaginaFuncoes() {
  useTituloDocumento('Objetos do banco: Funções');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosFuncoes(caminhos.objetosFuncoes);

  return (
    <>
      <CabecalhoPagina
        titulo="Funções"
        descricao={
          conexao
            ? 'As funções e os procedimentos do banco, com o código, as chamadas, o tempo que gastam e quem depende de cada um.'
            : descreverSemConexao(situacao)
        }
      />
      {conexao ? (
        <ListaConectada key={conexao.id} filtros={filtros} mudarFiltros={mudarFiltros} />
      ) : (
        <PainelSemConexao />
      )}
    </>
  );
}

interface ListaConectadaProps {
  filtros: FiltrosFuncoes;
  mudarFiltros: (mudanca: Partial<FiltrosFuncoes>) => void;
}

function useDadosDasFuncoes(filtros: ListaConectadaProps['filtros']) {
  const lista = useDadosAssincronos((signal) => objetoService.listarFuncoes(signal), []);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const funcoes = useMemo(() => lista.dados?.funcoes ?? [], [lista.dados]);
  const contexto = useMemo<ContextoDasFuncoes>(() => {
    const agora = new Date().toISOString();
    return {
      geradoEm: lista.dados?.geradoEm ?? agora,
      coletaDesde: lista.dados?.coletaDesde ?? agora,
      rastreamento: lista.dados?.rastreamento ?? 'PL',
    };
  }, [lista.dados]);
  const esquemas = useMemo(() => esquemasDasFuncoes(funcoes), [funcoes]);
  const linguagens = useMemo(() => linguagensDasFuncoes(funcoes), [funcoes]);
  const filtradas = useMemo(() => filtrarFuncoes(funcoes, filtros, contexto), [funcoes, filtros, contexto]);
  const pontos = useMemo(() => pontosDeAtencaoFuncoes(funcoes, contexto), [funcoes, contexto]);
  const contagens = useMemo(() => contarPorSituacaoFuncao(funcoes, contexto), [funcoes, contexto]);
  const lote = useMemo(
    () => (filtros.situacao === null ? null : loteDeComandosDasFuncoes(filtradas, filtros.situacao, contexto)),
    [filtros.situacao, filtradas, contexto],
  );
  const carregado = lista.dados !== null;
  const esquemaInexistente = carregado && filtros.esquema !== null && !esquemas.includes(filtros.esquema);
  const linguagemInexistente = carregado && filtros.linguagem !== null && !linguagens.includes(filtros.linguagem);

  return { lista, funcoes, contexto, esquemas, linguagens, filtradas, pontos, contagens, lote, carregado, esquemaInexistente, linguagemInexistente };
}

function ListaConectada({ filtros, mudarFiltros }: ListaConectadaProps) {
  const irParaOHistorico = useVerHistorico();
  const irParaOPlano = useVerPlano();
  const irParaObjeto = useVerObjeto();
  const chegada = useObjetoDaChegada();
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const veAcessos = usePermissao('BANCO_ACESSOS_VER');
  const { lista, funcoes, contexto, esquemas, linguagens, filtradas, pontos, contagens, lote, carregado, esquemaInexistente, linguagemInexistente } = useDadosDasFuncoes(filtros);
  const paginaAtual = usePaginaDaLista(filtradas, filtros.pagina, carregado, mudarFiltros);
  const item = useItemDaLista({
    todos: funcoes,
    filtrados: filtradas,
    chave: idDoItem,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (id) => `tr[data-funcao="${CSS.escape(id)}"] button`,
    carregado,
    chegada,
  });
  const permissoes = usePermissoesSobDemanda(item.aberto !== null && veAcessos);
  const semMedida = carregado && funcoes.length > 0 && contexto.rastreamento === 'NENHUM';

  useEffect(() => {
    if (esquemaInexistente) mudarFiltros({ esquema: null });
  }, [esquemaInexistente, mudarFiltros]);

  useEffect(() => {
    if (linguagemInexistente) mudarFiltros({ linguagem: null });
  }, [linguagemInexistente, mudarFiltros]);

  const seguirPonto = (alvo: AlvoDoPontoFuncao) => {
    if (alvo.tipo === 'FUNCAO') {
      item.abrirPelaChave(alvo.id, 'PAINEL');
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosFuncoes(), situacao: alvo.situacao });
    topo.current?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosFuncoes());
  };

  const atalho = (situacao: SituacaoFuncao, icone: LucideIcon): AtalhoDaLista => {
    const [singular, plural] = textosDosAtalhos[situacao];
    return {
      chave: situacao,
      icone,
      tom: tomDaSituacaoFuncao(situacao),
      quantidade: contagens[situacao],
      texto: pluralizar(contagens[situacao], singular, plural),
      ativo: filtros.situacao === situacao,
      aoAlternar: () => mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao }),
    };
  };

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacaoFuncoes);

  const coleta = textoDaColetaDasFuncoes(contexto);

  return (
    <div className={estilos.blocos}>
      {semMedida ? (
        <Nota tom="aviso" icone={TriangleAlert} titulo="O banco não mede as chamadas das funções.">
          <span className={estilos.notaComAcao}>
            <span>
              O <span className="codigo">track_functions</span> do servidor está em <span className="codigo">none</span>, e
              por isso nenhuma função é marcada sem chamadas ou pesada. Os dois comandos ligam a medida das funções em
              linguagens procedurais sem reiniciar o servidor. O Quorum não executa nada no banco.
            </span>
            <CopiarComandos lote={loteQueMedeAsFuncoes} seFalhar={ERRO_AO_COPIAR} />
          </span>
        </Nota>
      ) : null}

      <PanoramaDaLista
        emEspera={lista.dados === null && lista.carregando}
        visivel={carregado && funcoes.length > 0}
        esqueletoDaFigura={<EsqueletoTempoDasFuncoes />}
        figura={<TempoDasFuncoes funcoes={funcoes} contexto={contexto} aoAbrir={(funcao) => item.abrir(funcao, 'PAINEL')} />}
        itens={pontos.map((ponto): ItemDeAtencao => {
            const { acao, rotulo } = acaoDoPonto(ponto);
            return {
              chave: chaveDoPonto(ponto),
              tom: ponto.tom,
              icone: iconeDaSituacaoFuncao[ponto.tipo],
              objeto: ponto.funcao
                ? { esquema: ponto.funcao.esquema, nome: `${ponto.funcao.nome}(${ponto.funcao.argumentos})` }
                : null,
              titulo: ponto.titulo,
              texto: ponto.texto,
              acao,
              rotuloDaAcao: rotulo,
              aoSeguir: () => seguirPonto(ponto.alvo),
            };
          })}
        descricao={DESCRICAO_DOS_PONTOS}
        linhasPorFrase={LINHAS_POR_FRASE_EM_ESPERA}
      />

      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-funcoes" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-funcoes">
            Lista de funções
          </h2>
          <BarraFiltrosFuncoes
            busca={busca}
            filtros={filtros}
            esquemas={esquemas}
            linguagens={linguagens}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={carregado ? resumirFuncoes(funcoes, filtradas.length, filtros) : ''}
            complemento={
              carregado && funcoes.length > 0 ? (
                <Dica conteudo={coleta.completo}>
                  <p
                    className={juntarClasses(estilos.coleta, coleta.incompleta && estilos.coletaIncompleta)}
                  >
                    <Clock size={14} strokeWidth={2} aria-hidden="true" />
                    {coleta.incompleta && contexto.rastreamento !== 'NENHUM' ? coleta.completo : coleta.curto}
                  </p>
                </Dica>
              ) : null
            }
            emEspera={lista.dados === null && lista.carregando}
            rotuloDosAtalhos="Funções que pedem atenção"
            atalhos={[
              atalho('RISCO_DE_SEGURANCA', iconeDaSituacaoFuncao.RISCO_DE_SEGURANCA),
              atalho('PESADA', iconeDaSituacaoFuncao.PESADA),
              atalho('SEM_CHAMADAS', iconeDaSituacaoFuncao.SEM_CHAMADAS),
            ]}
            acao={lote ? <CopiarComandos key={lote.comandos.join(' ')} lote={lote} seFalhar={ERRO_AO_COPIAR} /> : null}
            mostrarLimpar={temFiltroAtivoFuncoes(filtros) && filtradas.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={item.regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoFuncoes linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
            tituloErro="Não foi possível carregar as funções"
          >
            {() =>
              funcoes.length === 0 ? (
                <EstadoVazio
                  icone={SquareFunction}
                  titulo="O banco não tem funções"
                  descricao="As funções e os procedimentos aparecem aqui assim que o banco tiver ao menos um fora dos esquemas do sistema e das extensões."
                />
              ) : filtradas.length === 0 ? (
                <SemResultado titulo="Nenhuma função encontrada" descricao={`Nenhuma das ${formatarNumero(funcoes.length)} rotinas corresponde aos filtros (${descreverFiltrosFuncoes(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <TabelaFuncoes
                    funcoes={paginaAtual.itens}
                    contexto={contexto}
                    busca={filtros.busca}
                    idAberta={item.chaveAberta}
                    rolarAteAberta={item.origem === 'LISTA'}
                    aoAbrir={(funcao) => item.abrir(funcao, 'LISTA')}
                    {...ordenacaoDaTabela}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtradas.length}
                    rotulo="Páginas da lista de funções"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalheFuncao
        funcao={item.aberto}
        contexto={contexto}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtradas.length}
        aoPercorrer={item.percorrer}
        aoVerHistorico={(consulta) => irParaOHistorico(consulta.id, PERIODO_DAS_FUNCOES)}
        aoVerPlano={(consulta) => irParaOPlano(consulta.id)}
        aoAbrirTabela={irParaObjeto.tabela}
        aoAbrirIndice={irParaObjeto.indice}
        aoAbrirVisao={irParaObjeto.visao}
        aoAbrirPapel={irParaObjeto.papel}
        quemAcessa={
          veAcessos ? (id) => <QuemAcessa objetoId={id} permissoes={permissoes} aoVer={irParaObjeto.permissoesDoObjeto} /> : undefined
        }
        aoFechar={item.fechar}
        focoAoFechar={item.linhaDoUltimoAberto}
      />
    </div>
  );
}
