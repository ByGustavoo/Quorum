import { useEffect, useMemo, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Clock, DatabaseZap, EyeOff, ScanEye } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { BarraFiltrosVisoes } from '@/components/objeto/BarraFiltrosVisoes';
import { DetalheVisao } from '@/components/objeto/DetalheVisao';
import { PanoramaDaLista } from '@/components/objeto/Panorama';
import type { ItemDeAtencao } from '@/components/objeto/PontosDeAtencao';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import type { AtalhoDaLista } from '@/components/objeto/ResumoDaLista';
import { EsqueletoVisoes, TabelaVisoes } from '@/components/objeto/TabelaVisoes';
import { EsqueletoUsoDasVisoes, UsoDasVisoes } from '@/components/objeto/UsoDasVisoes';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { ConteudoAssincrono, EstadoVazio, Painel } from '@/components/ui';
import { QuemAcessa } from '@/components/usuario/QuemAcessa';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosVisoes } from '@/hooks/objeto/useFiltrosVisoes';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useVerHistorico } from '@/hooks/consulta/useVerHistorico';
import { usePermissao } from '@/hooks/usePermissao';
import { usePermissoesSobDemanda } from '@/hooks/usuario/usePermissoesSobDemanda';
import { useObjetoDaChegada, useVerObjeto } from '@/hooks/objeto/useVerObjeto';
import { useVerPlano } from '@/hooks/consulta/useVerPlano';
import type { ConsultaDetalhadaDTO, FiltroSituacaoVisao, FiltrosVisoes, VisaoDTO } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useItemDaLista } from '@/hooks/useItemDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import {
  PERIODO_DAS_LEITURAS,
  descreverFiltrosVisoes,
  direcaoInicialDaOrdenacao,
  esquemasDasVisoes,
  filtrarVisoes,
  idDoObjeto,
  pontosDeAtencao,
  rotuloFiltroSituacao,
  resumirVisoes,
  semFiltrosVisoes,
  situacaoDaMaterializada,
  temFiltroAtivoVisoes,
  visoesSemLeitura,
} from '@/constants/objeto/visoes';
import type { AlvoDoPonto, ContextoDasVisoes, PontoDeAtencao, TipoPontoDeAtencao } from '@/constants/objeto/visoes';
import { controlesDeOrdenacao } from '@/utils/ordenacao';
import { caminhos } from '@/routes/caminhos';
import { objetoService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import { prefereMovimentoReduzido } from '@/utils/graficos';
import estilos from './PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 8;
const DESCRICAO_DOS_PONTOS = 'Do mais urgente ao menos urgente';
const LINHAS_POR_FRASE_EM_ESPERA = [2, 2, 1, 2];

const iconesDosPontos: Record<TipoPontoDeAtencao, LucideIcon> = {
  DESATUALIZADA_LIDA: Clock,
  SEM_DADOS: DatabaseZap,
  ATUALIZADA_SEM_LEITURA: EyeOff,
  SEM_LEITURA: EyeOff,
};

function rotuloDaAcaoDoPonto(ponto: PontoDeAtencao): string {
  if (ponto.alvo.tipo === 'FILTRO') {
    return `Filtrar a lista pelas views ${rotuloFiltroSituacao[ponto.alvo.situacao].toLowerCase()}`;
  }
  return `Abrir ${ponto.visao ? idDoObjeto(ponto.visao) : 'a view'}`;
}

function idDaVisao(visao: VisaoDTO): string {
  return visao.id;
}

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver as views que ele tem.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

export default function PaginaVisoes() {
  useTituloDocumento('Objetos do banco: Views');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosVisoes(caminhos.objetosVisoes);

  return (
    <>
      <CabecalhoPagina
        titulo="Views"
        descricao={
          conexao
            ? 'As views comuns e materializadas do banco, com o que cada uma lê e quem as consulta.'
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
  filtros: FiltrosVisoes;
  mudarFiltros: (mudanca: Partial<FiltrosVisoes>) => void;
}

function useDadosDasVisoes(filtros: ListaConectadaProps['filtros']) {
  const lista = useDadosAssincronos((signal) => objetoService.listarVisoes(signal), []);
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const visoes = useMemo(() => lista.dados?.visoes ?? [], [lista.dados]);
  const contexto = useMemo<ContextoDasVisoes>(
    () => ({ geradoEm: lista.dados?.geradoEm ?? new Date().toISOString(), semLeitura: visoesSemLeitura(visoes) }),
    [lista.dados, visoes],
  );
  const esquemas = useMemo(() => esquemasDasVisoes(visoes), [visoes]);
  const filtradas = useMemo(() => filtrarVisoes(visoes, filtros, contexto), [visoes, filtros, contexto]);
  const conhecidas = useMemo(() => new Set(visoes.map((visao) => visao.id)), [visoes]);
  const pontos = useMemo(() => pontosDeAtencao(visoes, contexto), [visoes, contexto]);
  const esquemaInexistente = lista.dados !== null && filtros.esquema !== null && !esquemas.includes(filtros.esquema);

  return { lista, visoes, contexto, esquemas, filtradas, conhecidas, pontos, esquemaInexistente };
}

function ListaConectada({ filtros, mudarFiltros }: ListaConectadaProps) {
  const irParaOHistorico = useVerHistorico();
  const irParaOPlano = useVerPlano();
  const irParaObjeto = useVerObjeto();
  const chegada = useObjetoDaChegada();
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const veAcessos = usePermissao('BANCO_ACESSOS_VER');
  const { lista, visoes, contexto, esquemas, filtradas, conhecidas, pontos, esquemaInexistente } = useDadosDasVisoes(filtros);
  const paginaAtual = usePaginaDaLista(filtradas, filtros.pagina, lista.dados !== null, mudarFiltros);
  const item = useItemDaLista({
    todos: visoes,
    filtrados: filtradas,
    chave: idDaVisao,
    paginaAtual: paginaAtual.pagina,
    mudarFiltros,
    seletorDaLinha: (id) => `tr[data-visao="${CSS.escape(id)}"] button`,
    carregado: lista.dados !== null,
    chegada,
  });
  const permissoes = usePermissoesSobDemanda(item.aberto !== null && veAcessos);

  useEffect(() => {
    if (esquemaInexistente) mudarFiltros({ esquema: null });
  }, [esquemaInexistente, mudarFiltros]);

  const seguirPonto = (alvo: AlvoDoPonto) => {
    if (alvo.tipo === 'VISAO') {
      item.abrirPelaChave(alvo.id, 'PAINEL');
      return;
    }
    setBusca('');
    mudarFiltros({ ...semFiltrosVisoes(), situacao: alvo.situacao });
    topo.current?.scrollIntoView({ block: 'start', behavior: prefereMovimentoReduzido() ? 'auto' : 'smooth' });
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosVisoes());
  };

  const ordenacaoDaTabela = controlesDeOrdenacao(filtros, mudarFiltros, direcaoInicialDaOrdenacao);

  return (
    <div className={estilos.blocos}>
      <PanoramaDaLista
        emEspera={lista.dados === null && lista.carregando}
        visivel={lista.dados !== null && visoes.length > 0}
        esqueletoDaFigura={<EsqueletoUsoDasVisoes />}
        figura={<UsoDasVisoes visoes={visoes} contexto={contexto} aoAbrir={(visao) => item.abrir(visao, 'PAINEL')} />}
        itens={pontos.map(
            (ponto): ItemDeAtencao => ({
              chave: ponto.alvo.tipo === 'VISAO' ? ponto.alvo.id : `${ponto.tipo}-${ponto.alvo.situacao}`,
              tom: ponto.tom,
              icone: iconesDosPontos[ponto.tipo],
              objeto: ponto.visao,
              titulo: ponto.titulo,
              texto: ponto.texto,
              acao: ponto.alvo.tipo === 'FILTRO' ? 'Ver na lista' : 'Abrir',
              rotuloDaAcao: rotuloDaAcaoDoPonto(ponto),
              aoSeguir: () => seguirPonto(ponto.alvo),
            }),
          )}
        descricao={DESCRICAO_DOS_PONTOS}
        linhasPorFrase={LINHAS_POR_FRASE_EM_ESPERA}
      />

      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-visoes" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-visoes">
            Lista de views
          </h2>
          <BarraFiltrosVisoes
            busca={busca}
            filtros={filtros}
            esquemas={esquemas}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={lista.dados ? resumirVisoes(visoes.length, filtradas.length, filtros) : ''}
            emEspera={lista.dados === null && lista.carregando}
            rotuloDosAtalhos="Views que pedem atenção"
            atalhos={atalhosDeAtencao(visoes, contexto, filtros.situacao, (situacao) =>
              mudarFiltros({ situacao: filtros.situacao === situacao ? null : situacao }),
            )}
            mostrarLimpar={temFiltroAtivoVisoes(filtros) && filtradas.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={item.regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoVisoes linhas={LINHAS_DO_ESQUELETO} {...ordenacaoDaTabela} />}
            tituloErro="Não foi possível carregar as views"
          >
            {() =>
              visoes.length === 0 ? (
                <EstadoVazio
                  icone={ScanEye}
                  titulo="O banco não tem views"
                  descricao="As views comuns e materializadas aparecem aqui assim que o banco tiver ao menos uma fora dos esquemas do sistema."
                />
              ) : filtradas.length === 0 ? (
                <SemResultado titulo="Nenhuma view encontrada" descricao={`Nenhuma das ${formatarNumero(visoes.length)} views corresponde aos filtros (${descreverFiltrosVisoes(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <TabelaVisoes
                    visoes={paginaAtual.itens}
                    contexto={contexto}
                    idAberta={item.chaveAberta}
                    rolarAteAberta={item.origem === 'LISTA'}
                    aoAbrir={(visao) => item.abrir(visao, 'LISTA')}
                    {...ordenacaoDaTabela}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtradas.length}
                    rotulo="Páginas da lista de views"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalheVisao
        visao={item.aberto}
        contexto={contexto}
        conhecidas={conhecidas}
        posicao={item.posicao >= 0 ? item.posicao + 1 : null}
        total={filtradas.length}
        aoPercorrer={item.percorrer}
        aoAbrirObjeto={(id: string) => (conhecidas.has(id) ? item.abrirPelaChave(id, item.origem) : irParaObjeto.tabela(id))}
        aoAbrirPapel={irParaObjeto.papel}
        quemAcessa={
          veAcessos ? (id) => <QuemAcessa objetoId={id} permissoes={permissoes} aoVer={irParaObjeto.permissoesDoObjeto} /> : undefined
        }
        aoVerHistorico={(consulta: ConsultaDetalhadaDTO) => irParaOHistorico(consulta.id, PERIODO_DAS_LEITURAS)}
        aoVerPlano={(consulta: ConsultaDetalhadaDTO) => irParaOPlano(consulta.id)}
        aoFechar={item.fechar}
        focoAoFechar={item.linhaDoUltimoAberto}
      />
    </div>
  );
}

function atalhosDeAtencao(
  visoes: VisaoDTO[],
  contexto: ContextoDasVisoes,
  ativa: FiltroSituacaoVisao | null,
  aoAlternar: (situacao: FiltroSituacaoVisao) => void,
): AtalhoDaLista[] {
  const contar = (situacao: 'NAO_POPULADA' | 'DESATUALIZADA') =>
    visoes.filter((visao) => situacaoDaMaterializada(visao, contexto.geradoEm) === situacao).length;
  const desatualizadas = contar('DESATUALIZADA');

  const atalho = (
    situacao: FiltroSituacaoVisao,
    icone: LucideIcon,
    quantidade: number,
    texto: string,
    tom: AtalhoDaLista['tom'] = 'aviso',
  ): AtalhoDaLista => ({
    chave: situacao,
    icone,
    tom,
    quantidade,
    texto,
    ativo: ativa === situacao,
    aoAlternar: () => aoAlternar(situacao),
  });

  return [
    atalho('SEM_DADOS', DatabaseZap, contar('NAO_POPULADA'), 'sem dados', 'erro'),
    atalho('DESATUALIZADAS', Clock, desatualizadas, pluralizar(desatualizadas, 'desatualizada', 'desatualizadas')),
    atalho('SEM_LEITURA', EyeOff, contexto.semLeitura.size, 'sem leitura em 30 dias'),
  ];
}
