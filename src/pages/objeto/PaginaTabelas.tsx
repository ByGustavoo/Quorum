import { useEffect, useMemo, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Clock, Table2 } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { BarraFiltrosTabelas } from '@/components/objeto/BarraFiltrosTabelas';
import { CopiarComandos } from '@/components/objeto/CopiarComandos';
import { DetalheTabela } from '@/components/objeto/DetalheTabela';
import { EspacoDasTabelas, EsqueletoEspacoDasTabelas } from '@/components/objeto/EspacoDasTabelas';
import { PanoramaDaLista } from '@/components/objeto/Panorama';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { iconeDaSituacaoTabela } from '@/components/objeto/SeloSituacaoTabela';
import { EsqueletoTabelas, TabelaDeTabelas } from '@/components/objeto/TabelaDeTabelas';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { ConteudoAssincrono, Dica, EstadoVazio, Painel } from '@/components/ui';
import { QuemAcessa } from '@/components/usuario/QuemAcessa';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosTabelas } from '@/hooks/objeto/useFiltrosTabelas';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useVerHistorico } from '@/hooks/consulta/useVerHistorico';
import { usePermissao } from '@/hooks/usePermissao';
import { usePermissoesSobDemanda } from '@/hooks/usuario/usePermissoesSobDemanda';
import { useObjetoDaChegada, useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import { useVerPlano } from '@/hooks/consulta/useVerPlano';
import type { FiltrosTabelas, SituacaoTabela, TabelaDTO } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import {
  PERIODO_DAS_TABELAS,
  contarPorSituacao,
  descreverFiltrosTabelas,
  direcaoInicialDaOrdenacaoTabelas,
  esquemasDasTabelas,
  filtrarTabelas,
  loteDeComandosDasTabelas,
  pontosDeAtencaoTabelas,
  resumirTabelas,
  rotuloFiltroSituacaoTabela,
  semFiltrosTabelas,
  temFiltroAtivoTabelas,
  textoDaColetaDasTabelas,
  tomDaSituacao,
} from '@/constants/objeto/tabelas';
import type { AlvoDoPontoTabela, ContextoDasTabelas, PontoDeAtencaoTabela } from '@/constants/objeto/tabelas';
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
const LINHAS_POR_FRASE_EM_ESPERA = [3, 3, 2, 2, 2];
const ERRO_AO_COPIAR = 'O navegador bloqueou a área de transferência. Abra cada tabela e copie o comando pelo detalhe.';

const textosDosAtalhos: Record<SituacaoTabela, [singular: string, plural: string]> = {
  IDADE_ALTA: ['com idade alta', 'com idade alta'],
  PRECISA_VACUUM: ['precisa de VACUUM', 'precisam de VACUUM'],
  LIDA_INTEIRA: ['lida inteira', 'lidas inteiras'],
  ESTATISTICAS_DESATUALIZADAS: ['com estatísticas antigas', 'com estatísticas antigas'],
  SEM_CHAVE_PRIMARIA: ['sem chave primária', 'sem chave primária'],
};

function idDaTabela(tabela: TabelaDTO): string {
  return tabela.id;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver as tabelas que ele tem.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

function chaveDoPonto(ponto: PontoDeAtencaoTabela): string {
  return ponto.alvo.tipo === 'TABELA' ? `${ponto.tipo}-${ponto.alvo.id}` : `${ponto.tipo}-filtro`;
}

function acaoDoPonto(ponto: PontoDeAtencaoTabela): { acao: string; rotulo: string } {
  if (ponto.alvo.tipo === 'FILTRO') {
    return {
      acao: 'Ver na lista',
      rotulo: `Filtrar a lista pelas tabelas: ${rotuloFiltroSituacaoTabela[ponto.alvo.situacao].toLowerCase()}`,
    };
  }
  return { acao: 'Abrir', rotulo: `Abrir ${ponto.tabela ? idDoObjeto(ponto.tabela) : 'a tabela'}` };
}

export default function PaginaTabelas() {
  useTituloDocumento('Objetos do banco: Tabelas');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosTabelas(caminhos.objetosTabelas);

  return (
    <>
      <CabecalhoPagina
        titulo="Tabelas"
        descricao={
          conexao
            ? 'As tabelas do banco, com o espaço que ocupam, como são lidas, quanto crescem e a manutenção que pedem.'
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
  filtros: FiltrosTabelas;
  mudarFiltros: (mudanca: Partial<FiltrosTabelas>) => void;
}

function useDadosDasTabelas(filtros: ListaConectadaProps['filtros']) {
  const lista = useDadosAssincronos((signal) => objetoService.listarTabelas(signal), []);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const tabelas = useMemo(() => lista.dados?.tabelas ?? [], [lista.dados]);
  const contexto = useMemo<ContextoDasTabelas>(() => {
    const agora = new Date().toISOString();
    return { geradoEm: lista.dados?.geradoEm ?? agora, coletaDesde: lista.dados?.coletaDesde ?? agora };
  }, [lista.dados]);
  const esquemas = useMemo(() => esquemasDasTabelas(tabelas), [tabelas]);
  const filtradas = useMemo(() => filtrarTabelas(tabelas, filtros), [tabelas, filtros]);
  const pontos = useMemo(() => pontosDeAtencaoTabelas(tabelas, contexto), [tabelas, contexto]);
  const contagens = useMemo(() => contarPorSituacao(tabelas), [tabelas]);
  const lote = useMemo(
    () => (filtros.situacao === null ? null : loteDeComandosDasTabelas(filtradas, filtros.situacao)),
    [filtros.situacao, filtradas],
  );
  const carregado = lista.dados !== null;
  const esquemaInexistente = carregado && filtros.esquema !== null && !esquemas.includes(filtros.esquema);

  return { lista, tabelas, contexto, esquemas, filtradas, pontos, contagens, lote, carregado, esquemaInexistente };
}

function ListaConectada({ filtros, mudarFiltros }: ListaConectadaProps) {
  const irParaOHistorico = useVerHistorico();
  const irParaOPlano = useVerPlano();
  const irParaObjeto = useVerObjeto();
  const chegada = useObjetoDaChegada();
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const veAcessos = usePermissao('BANCO_ACESSOS_VER');
  const { lista, tabelas, contexto, esquemas, filtradas, pontos, contagens, lote, carregado, esquemaInexistente } = useDadosDasTabelas(filtros);
  const paginaAtual = usePaginaDaLista(filtradas, filtros.pagina, carregado, mudarFiltros);
  const item = useItemDaLista({
    todos: tabelas,
    filtrados: filtradas,
    chave: idDaTabela,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (id) => `tr[data-tabela="${CSS.escape(id)}"] button`,
    carregado,
    chegada,
  });
  const permissoes = usePermissoesSobDemanda(item.aberto !== null && veAcessos);

  useEffect(() => {
    if (esquemaInexistente) mudarFiltros({ esquema: null });
  }, [esquemaInexistente, mudarFiltros]);

  const seguirPonto = (alvo: AlvoDoPontoTabela) => {
    if (alvo.tipo === 'TABELA') {
      item.abrirPelaChave(alvo.id, 'PAINEL');
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosTabelas(), situacao: alvo.situacao });
    topo.current?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosTabelas());
  };

  const atalho = (situacao: SituacaoTabela, icone: LucideIcon): AtalhoDaLista => {
    const [singular, plural] = textosDosAtalhos[situacao];
    return {
      chave: situacao,
      icone,
      tom: tomDaSituacao(situacao),
      quantidade: contagens[situacao],
      texto: pluralizar(contagens[situacao], singular, plural),
      ativo: filtros.situacao === situacao,
      aoAlternar: () => mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao }),
    };
  };

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacaoTabelas);

  const coleta = textoDaColetaDasTabelas(contexto);

  return (
    <div className={estilos.blocos}>
      <PanoramaDaLista
        emEspera={lista.dados === null && lista.carregando}
        visivel={carregado && tabelas.length > 0}
        esqueletoDaFigura={<EsqueletoEspacoDasTabelas />}
        figura={<EspacoDasTabelas tabelas={tabelas} aoAbrir={(tabela) => item.abrir(tabela, 'PAINEL')} />}
        itens={pontos.map((ponto): ItemDeAtencao => {
            const { acao, rotulo } = acaoDoPonto(ponto);
            return {
              chave: chaveDoPonto(ponto),
              tom: ponto.tom,
              icone: iconeDaSituacaoTabela[ponto.tipo],
              objeto: ponto.tabela,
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

      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-tabelas" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-tabelas">
            Lista de tabelas
          </h2>
          <BarraFiltrosTabelas
            busca={busca}
            filtros={filtros}
            esquemas={esquemas}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={carregado ? resumirTabelas(tabelas, filtradas.length, filtros) : ''}
            complemento={
              carregado && tabelas.length > 0 ? (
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
            rotuloDosAtalhos="Tabelas que pedem atenção"
            atalhos={[
              atalho('IDADE_ALTA', iconeDaSituacaoTabela.IDADE_ALTA),
              atalho('PRECISA_VACUUM', iconeDaSituacaoTabela.PRECISA_VACUUM),
              atalho('LIDA_INTEIRA', iconeDaSituacaoTabela.LIDA_INTEIRA),
              atalho('ESTATISTICAS_DESATUALIZADAS', iconeDaSituacaoTabela.ESTATISTICAS_DESATUALIZADAS),
              atalho('SEM_CHAVE_PRIMARIA', iconeDaSituacaoTabela.SEM_CHAVE_PRIMARIA),
            ]}
            acao={lote ? <CopiarComandos key={lote.comandos.join(' ')} lote={lote} seFalhar={ERRO_AO_COPIAR} /> : null}
            mostrarLimpar={temFiltroAtivoTabelas(filtros) && filtradas.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={item.regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoTabelas linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
            tituloErro="Não foi possível carregar as tabelas"
          >
            {() =>
              tabelas.length === 0 ? (
                <EstadoVazio
                  icone={Table2}
                  titulo="O banco não tem tabelas"
                  descricao="As tabelas aparecem aqui assim que o banco tiver ao menos uma fora dos esquemas do sistema."
                />
              ) : filtradas.length === 0 ? (
                <SemResultado titulo="Nenhuma tabela encontrada" descricao={`Nenhuma das ${formatarNumero(tabelas.length)} tabelas corresponde aos filtros (${descreverFiltrosTabelas(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <TabelaDeTabelas
                    tabelas={paginaAtual.itens}
                    contexto={contexto}
                    idAberta={item.chaveAberta}
                    rolarAteAberta={item.origem === 'LISTA'}
                    aoAbrir={(tabela) => item.abrir(tabela, 'LISTA')}
                    {...ordenacaoDaTabela}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtradas.length}
                    rotulo="Páginas da lista de tabelas"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalheTabela
        tabela={item.aberto}
        contexto={contexto}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtradas.length}
        aoPercorrer={item.percorrer}
        aoVerHistorico={(consulta) => irParaOHistorico(consulta.id, PERIODO_DAS_TABELAS)}
        aoVerPlano={(consulta) => irParaOPlano(consulta.id)}
        aoAbrirIndice={(indice, tabela) => irParaObjeto.indice(indice.id, tabela.id)}
        aoVerIndices={(tabela) => irParaObjeto.indicesDaTabela(tabela.id)}
        aoAbrirVisao={irParaObjeto.visao}
        aoAbrirFuncao={irParaObjeto.funcao}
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
