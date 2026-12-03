import { useEffect, useMemo, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Clock, CopyMinus, CopyX, EyeOff, Lightbulb, OctagonAlert, Waypoints } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { BarraFiltrosIndices } from '@/components/objeto/BarraFiltrosIndices';
import { CopiarComandos } from '@/components/objeto/CopiarComandos';
import { CustoDosIndices, EsqueletoCustoDosIndices } from '@/components/objeto/CustoDosIndices';
import { DetalheIndice } from '@/components/objeto/DetalheIndice';
import { PanoramaDaLista } from '@/components/objeto/Panorama';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { EsqueletoSugestoesDeIndices, SugestoesDeIndices } from '@/components/objeto/SugestoesDeIndices';
import { EsqueletoIndices, TabelaIndices } from '@/components/objeto/TabelaIndices';
import { SemResultado } from '@/components/comum/SemResultado';
import { Abas, ConteudoAssincrono, Dica, EstadoVazio, idDaAba, Painel, PainelDaAba } from '@/components/ui';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import type { Aba } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosIndices } from '@/hooks/objeto/useFiltrosIndices';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useVerHistorico } from '@/hooks/consulta/useVerHistorico';
import { useObjetoDaChegada, useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import { useVerPlano } from '@/hooks/consulta/useVerPlano';
import type { AbaIndices, FiltroSituacaoIndice, FiltrosIndices, IndiceDTO, UsoDoIndiceDTO } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import {
  PERIODO_DO_USO,
  contarPorFiltro,
  descreverFiltrosIndices,
  direcaoInicialDaOrdenacaoIndices,
  esquemasDosIndices,
  filtrarIndices,
  idDaTabela,
  loteDeComandos,
  pontosDeAtencaoIndices,
  resumirIndices,
  rotuloFiltroSituacaoIndice,
  semFiltrosIndices,
  sobreposicoesDosIndices,
  tabelasDosIndices,
  temFiltroAtivoIndices,
  textoDaColeta,
} from '@/constants/objeto/indices';
import type {
  AlvoDoPontoIndice,
  ContextoDosIndices,
  PontoDeAtencaoIndice,
  TipoPontoDeAtencaoIndice,
} from '@/constants/objeto/indices';
import { idDoObjeto } from '@/constants/objeto/visoes';
import { controlesDeOrdenacao } from '@/utils/ordenacao';
import { caminhos } from '@/routes/caminhos';
import { objetoService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import { prefereMovimentoReduzido } from '@/utils/graficos';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 8;
const DESCRICAO_DOS_PONTOS = 'Do mais urgente ao menos urgente';
const LINHAS_POR_FRASE_EM_ESPERA = [3, 2, 2, 2, 2];
const ID_DAS_ABAS = 'indices';

const iconesDosPontos: Record<TipoPontoDeAtencaoIndice, LucideIcon> = {
  INVALIDO: OctagonAlert,
  DUPLICADO: CopyX,
  REDUNDANTE: CopyMinus,
  SEM_USO: EyeOff,
  SUGERIDOS: Lightbulb,
};

const EXTRAS_DA_CHEGADA = { aba: 'EXISTENTES' };

function idDoIndice(indice: IndiceDTO): string {
  return indice.id;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver os índices que ele tem.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

function chaveDoPonto(ponto: PontoDeAtencaoIndice): string {
  if (ponto.alvo.tipo === 'INDICE') return ponto.alvo.id;
  if (ponto.alvo.tipo === 'FILTRO') return `${ponto.tipo}-${ponto.alvo.situacao}`;
  return ponto.tipo;
}

function acaoDoPonto(ponto: PontoDeAtencaoIndice): { acao: string; rotulo: string } {
  if (ponto.alvo.tipo === 'FILTRO') {
    return {
      acao: 'Ver na lista',
      rotulo: `Filtrar a lista pelos índices ${rotuloFiltroSituacaoIndice[ponto.alvo.situacao].toLowerCase()}`,
    };
  }
  if (ponto.alvo.tipo === 'SUGESTOES') return { acao: 'Ver sugestões', rotulo: 'Abrir a aba dos índices sugeridos pelos planos' };
  return { acao: 'Abrir', rotulo: `Abrir ${ponto.indice ? idDoObjeto(ponto.indice) : 'o índice'}` };
}

export default function PaginaIndices() {
  useTituloDocumento('Objetos do banco: Índices');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosIndices(caminhos.objetosIndices);

  return (
    <>
      <CabecalhoPagina
        titulo="Índices"
        descricao={
          conexao
            ? 'Os índices do banco, com o espaço que ocupam, o quanto são lidos e o que custa mantê-los.'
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
  filtros: FiltrosIndices;
  mudarFiltros: (mudanca: Partial<FiltrosIndices>) => void;
}

function useDadosDosIndices(filtros: ListaConectadaProps['filtros']) {
  const lista = useDadosAssincronos((signal) => objetoService.listarIndices(signal), []);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const indices = useMemo(() => lista.dados?.indices ?? [], [lista.dados]);
  const sugestoes = useMemo(() => lista.dados?.sugestoes ?? [], [lista.dados]);
  const contexto = useMemo<ContextoDosIndices>(() => {
    const agora = new Date().toISOString();
    return {
      geradoEm: lista.dados?.geradoEm ?? agora,
      coletaDesde: lista.dados?.coletaDesde ?? agora,
      sobreposicoes: sobreposicoesDosIndices(indices),
    };
  }, [lista.dados, indices]);
  const esquemas = useMemo(() => esquemasDosIndices(indices), [indices]);
  const tabelas = useMemo(() => tabelasDosIndices(indices, filtros.esquema), [indices, filtros.esquema]);
  const filtrados = useMemo(() => filtrarIndices(indices, filtros, contexto), [indices, filtros, contexto]);
  const pontos = useMemo(() => pontosDeAtencaoIndices(indices, sugestoes, contexto), [indices, sugestoes, contexto]);
  const contagens = useMemo(() => contarPorFiltro(indices, contexto), [indices, contexto]);
  const lote = useMemo(
    () => (filtros.situacao === null ? null : loteDeComandos(filtrados, contexto)),
    [filtros.situacao, filtrados, contexto],
  );
  const carregado = lista.dados !== null;
  const esquemaInexistente = carregado && filtros.esquema !== null && !esquemas.includes(filtros.esquema);
  const tabelaInexistente = carregado && filtros.tabela !== null && !tabelas.includes(filtros.tabela);

  return { lista, indices, sugestoes, contexto, esquemas, tabelas, filtrados, pontos, contagens, lote, carregado, esquemaInexistente, tabelaInexistente };
}

function ListaConectada({ filtros, mudarFiltros }: ListaConectadaProps) {
  const irParaOHistorico = useVerHistorico();
  const irParaOPlano = useVerPlano();
  const irParaObjeto = useVerObjeto();
  const chegada = useObjetoDaChegada();
  const inicio = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const { lista, indices, sugestoes, contexto, esquemas, tabelas, filtrados, pontos, contagens, lote, carregado, esquemaInexistente, tabelaInexistente } = useDadosDosIndices(filtros);
  const paginaAtual = usePaginaDaLista(filtrados, filtros.pagina, carregado, mudarFiltros);
  const item = useItemDaLista({
    todos: indices,
    filtrados,
    chave: idDoIndice,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (id) => `tr[data-indice="${CSS.escape(id)}"] button`,
    carregado,
    chegada,
    extrasDaChegada: EXTRAS_DA_CHEGADA,
  });

  useEffect(() => {
    if (esquemaInexistente) mudarFiltros({ esquema: null });
    else if (tabelaInexistente) mudarFiltros({ tabela: null });
  }, [esquemaInexistente, tabelaInexistente, mudarFiltros]);

  const rolarAte = (elemento: HTMLElement | null) =>
    elemento?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });

  const seguirPonto = (alvo: AlvoDoPontoIndice) => {
    if (alvo.tipo === 'INDICE') {
      item.abrirPelaChave(alvo.id, 'PAINEL');
      return;
    }
    if (alvo.tipo === 'SUGESTOES') {
      mudarAba('SUGERIDOS');
      document.getElementById(idDaAba(ID_DAS_ABAS, 'SUGERIDOS'))?.focus({ preventScroll: true });
      rolarAte(inicio.current);
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosIndices(), situacao: alvo.situacao, aba: 'EXISTENTES' });
    rolarAte(inicio.current);
  };

  const mudarAba = (aba: AbaIndices) => {
    if (aba !== filtros.aba) mudarFiltros({ aba });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    inicio.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosIndices());
  };

  const alternarSituacao = (situacao: FiltroSituacaoIndice) =>
    mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao });

  const filtrarPelaFigura = (situacao: FiltroSituacaoIndice) => {
    const ativo = filtros.aba === 'EXISTENTES' && filtros.situacao === situacao;
    mudarFiltros({ situacao: ativo ? null : situacao, aba: 'EXISTENTES' });
    if (!ativo) rolarAte(inicio.current);
  };

  const filtrarTabelaPelaFigura = (tabela: string) => {
    const ativa = filtros.aba === 'EXISTENTES' && filtros.tabela === tabela;
    mudarFiltros({ tabela: ativa ? null : tabela, esquema: null, aba: 'EXISTENTES' });
    if (!ativa) rolarAte(inicio.current);
  };

  const atalho = (
    situacao: FiltroSituacaoIndice,
    icone: LucideIcon,
    singular: string,
    plural: string,
    tom: AtalhoDaLista['tom'] = 'aviso',
  ): AtalhoDaLista => ({
    chave: situacao,
    icone,
    tom,
    quantidade: contagens[situacao],
    texto: pluralizar(contagens[situacao], singular, plural),
    ativo: filtros.situacao === situacao,
    aoAlternar: () => alternarSituacao(situacao),
  });

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacaoIndices);

  const verHistorico = (consulta: { id: string }) => irParaOHistorico(consulta.id, PERIODO_DO_USO);
  const abas: Aba<AbaIndices>[] = [
    { valor: 'EXISTENTES', rotulo: 'Índices existentes', rotuloCurto: 'Existentes', quantidade: carregado ? indices.length : null },
    { valor: 'SUGERIDOS', rotulo: 'Sugeridos pelos planos', rotuloCurto: 'Sugeridos', quantidade: carregado ? sugestoes.length : null },
  ];
  const coleta = textoDaColeta(contexto);

  return (
    <div className={estilos.blocos}>
      <PanoramaDaLista
        emEspera={lista.dados === null && lista.carregando}
        visivel={carregado && indices.length > 0}
        esqueletoDaFigura={<EsqueletoCustoDosIndices />}
        figura={<CustoDosIndices
        indices={indices}
        contexto={contexto}
        situacaoAtiva={filtros.aba === 'EXISTENTES' ? filtros.situacao : null}
        tabelaAtiva={filtros.aba === 'EXISTENTES' ? filtros.tabela : null}
        aoFiltrarSituacao={filtrarPelaFigura}
        aoFiltrarTabela={filtrarTabelaPelaFigura}
      />}
        itens={pontos.map((ponto): ItemDeAtencao => {
            const { acao, rotulo } = acaoDoPonto(ponto);
            return {
              chave: chaveDoPonto(ponto),
              tom: ponto.tom,
              icone: iconesDosPontos[ponto.tipo],
              objeto: ponto.indice,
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

      <div ref={inicio} className={estilos.ancora}>
        <Painel como="div" espacamento="nenhum" aria-busy={lista.carregando}>
          <Abas
            id={ID_DAS_ABAS}
            rotulo="Índices do banco"
            abas={abas}
            valor={filtros.aba}
            aoMudar={mudarAba}
          />

          <PainelDaAba id={ID_DAS_ABAS} valor="EXISTENTES" ativa={filtros.aba === 'EXISTENTES'}>
            <div className={estilos.topo}>
              <h2 className="visualmente-oculto">Lista de índices</h2>
              <BarraFiltrosIndices
                busca={busca}
                filtros={filtros}
                esquemas={esquemas}
                tabelas={tabelas}
                aoDigitarBusca={setBusca}
                aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
                aoMudar={mudarFiltros}
              />
              <ResumoDaLista
                contagem={carregado ? resumirIndices(indices, filtrados.length, filtros) : ''}
                complemento={
                  carregado && indices.length > 0 ? (
                    <Dica conteudo={coleta.completo}>
                      <p
                        className={juntarClasses(estilos.coleta, coleta.incompleta && estilos.coletaIncompleta)}
                      >
                        <Clock size={14} strokeWidth={2} aria-hidden="true" />
                        {coleta.incompleta ? coleta.completo : coleta.curto}
                      </p>
                    </Dica>
                  ) : null
                }
                emEspera={lista.dados === null && lista.carregando}
                rotuloDosAtalhos="Índices que pedem atenção"
                atalhos={[
                  atalho('INVALIDOS', OctagonAlert, 'inválido', 'inválidos', 'erro'),
                  atalho('DUPLICADOS', CopyX, 'duplicado', 'duplicados'),
                  atalho('SEM_USO', EyeOff, 'sem uso em 30 dias', 'sem uso em 30 dias'),
                ]}
                acao={lote ? <CopiarComandos key={lote.comandos.join(' ')} lote={lote} /> : null}
                mostrarLimpar={temFiltroAtivoIndices(filtros) && filtrados.length > 0}
                aoLimpar={limparFiltros}
              />
            </div>

            <div ref={item.regiao}>
              <ConteudoAssincrono
                resultado={lista}
                esqueleto={<EsqueletoIndices linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
                tituloErro="Não foi possível carregar os índices"
              >
                {() =>
                  indices.length === 0 ? (
                    <EstadoVazio
                      icone={Waypoints}
                      titulo="O banco não tem índices"
                      descricao="Os índices aparecem aqui assim que o banco tiver ao menos uma tabela com índice fora dos esquemas do sistema."
                    />
                  ) : filtrados.length === 0 ? (
                    <SemResultado titulo="Nenhum índice encontrado" descricao={`Nenhum dos ${formatarNumero(indices.length)} índices corresponde aos filtros (${descreverFiltrosIndices(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
                  ) : (
                    <>
                      <TabelaIndices
                        indices={paginaAtual.itens}
                        contexto={contexto}
                        idAberto={item.chaveAberta}
                        rolarAteAberto={item.origem === 'LISTA'}
                        aoAbrir={(indice) => item.abrir(indice, 'LISTA')}
                        {...ordenacaoDaTabela}
                      />
                      <PaginacaoDaLista
                        pagina={paginaAtual}
                        total={filtrados.length}
                        rotulo="Páginas da lista de índices"
                        aoMudar={mudarPagina}
                        className={estilos.paginacao}
                      />
                    </>
                  )
                }
              </ConteudoAssincrono>
            </div>
          </PainelDaAba>

          <PainelDaAba id={ID_DAS_ABAS} valor="SUGERIDOS" ativa={filtros.aba === 'SUGERIDOS'}>
            <ConteudoAssincrono
              resultado={lista}
              esqueleto={<EsqueletoSugestoesDeIndices />}
              tituloErro="Não foi possível carregar os índices sugeridos"
            >
              {() =>
                sugestoes.length === 0 ? (
                  <EstadoVazio
                    icone={Lightbulb}
                    titulo="Nenhum índice sugerido"
                    descricao="Os planos de execução dos últimos 30 dias não pedem nenhum índice que o banco ainda não tenha."
                  />
                ) : (
                  <SugestoesDeIndices
                    sugestoes={sugestoes}
                    aoVerPlano={(consulta) => irParaOPlano(consulta.id)}
                    aoVerHistorico={verHistorico}
                  />
                )
              }
            </ConteudoAssincrono>
          </PainelDaAba>
        </Painel>
      </div>

      <DetalheIndice
        indice={item.aberto}
        indices={indices}
        contexto={contexto}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtrados.length}
        aoPercorrer={item.percorrer}
        aoAbrirIndice={(id) => item.abrirPelaChave(id, item.origem)}
        aoVerTabela={(indice: IndiceDTO) =>
          indice.tabela.tipo === 'TABELA' ? irParaObjeto.tabela(idDaTabela(indice)) : irParaObjeto.visao(idDaTabela(indice))
        }
        aoAbrirFuncao={irParaObjeto.funcao}
        aoVerHistorico={(uso: UsoDoIndiceDTO) => verHistorico(uso.consulta)}
        aoVerPlano={(uso: UsoDoIndiceDTO) =>
          irParaOPlano(uso.consulta.id, uso.versao === uso.versaoAtual ? null : uso.versao)
        }
        aoCompararPlanos={(uso: UsoDoIndiceDTO) => irParaOPlano(uso.consulta.id, uso.versaoAtual, uso.versao)}
        aoFechar={item.fechar}
        focoAoFechar={item.linhaDoUltimoAberto}
      />
    </div>
  );
}
