import { useEffect, useMemo, useRef, useState } from 'react';
import { Ban, ChevronRight, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { ResumoDaLista } from '@/components/objeto/ResumoDaLista';
import { BarraFiltrosAlteracoes } from '@/components/usuario/BarraFiltrosAlteracoes';
import { DetalheAlteracao } from '@/components/usuario/DetalheAlteracao';
import { EsqueletoLinhaDoTempoAlteracoes, LinhaDoTempoAlteracoes } from '@/components/usuario/LinhaDoTempoAlteracoes';
import { PaginacaoDaLista } from '@/components/comum/PaginacaoDaLista';
import { SemResultado } from '@/components/comum/SemResultado';
import { Botao, ConteudoAssincrono, EstadoVazio, Painel } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { useFiltrosAlteracoes } from '@/hooks/usuario/useFiltrosAlteracoes';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import type { AlteracaoDTO, FiltrosAlteracoes } from '@/types';
import { useBuscaAdiada } from '@/hooks/useBuscaAdiada';
import { usePaginaDaLista } from '@/hooks/usePaginaDaLista';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useAlteracoes } from '@/providers/ProvedorAlteracoes';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import { capacidadeDasOperacoes } from '@/constants/usuario/capacidadeAlteracoes';
import type { SentidoDoPasso } from '@/constants/consulta/filtrosConsultas';
import {
  contarPorEstado,
  descreverFiltrosAlteracoes,
  filtrarAlteracoes,
  papeisDoHistorico,
  resumirAlteracoes,
  semFiltrosAlteracoes,
  temFiltroAtivoAlteracoes,
} from '@/constants/usuario/historicoAlteracoes';
import { paginaDaPosicao } from '@/utils/paginacaoLocal';
import { indexarPermissoes } from '@/constants/usuario/permissoes';
import { caminhos } from '@/routes/caminhos';
import { usuarioService } from '@/services';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import estilos from '@/pages/objeto/PaginaObjetos.module.css';

const LINHAS_DO_ESQUELETO = 6;

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para ver o que o Quorum mudou nos papéis dele.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

export default function PaginaAlteracoes() {
  useTituloDocumento('Usuários e permissões: Alterações');
  const { situacao, conexao } = useConexao();
  const { filtros, mudarFiltros } = useFiltrosAlteracoes(caminhos.usuariosAlteracoes);

  return (
    <>
      <CabecalhoPagina
        titulo="Alterações"
        descricao={
          conexao
            ? 'O que o Quorum mudou nos papéis e nas permissões deste servidor: quem fez, quando, os comandos que rodaram e o que o banco recusou.'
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
  filtros: FiltrosAlteracoes;
  mudarFiltros: (mudanca: Partial<FiltrosAlteracoes>) => void;
}

function ListaConectada({ filtros, mudarFiltros }: ListaConectadaProps) {
  const { abrir: alterar, versao } = useAlteracoes();
  const navegar = useNavigate();
  const regiao = useRef<HTMLDivElement>(null);
  const topo = useRef<HTMLDivElement>(null);
  const { busca, setBusca, buscaDigitada } = useBuscaAdiada(filtros.busca, mudarFiltros);
  const [idAberta, setIdAberta] = useState<string | null>(null);
  const [rolarAteAberta, setRolarAteAberta] = useState(true);

  const lista = useDadosAssincronos((signal) => usuarioService.listarAlteracoes(signal), [versao]);
  const pedirEstado = idAberta !== null;
  const estado = useDadosAssincronos(
    async (signal) => {
      if (!pedirEstado) return null;
      const [papeis, permissoes] = await Promise.all([usuarioService.listarPapeis(signal), usuarioService.listarPermissoes(signal)]);
      return { papeis, indice: indexarPermissoes(permissoes) };
    },
    [pedirEstado, versao],
  );
  const sessaoEncerrada = ehErroApi(lista.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const alteracoes = useMemo(() => lista.dados?.alteracoes ?? [], [lista.dados]);
  const filtradas = useMemo(() => filtrarAlteracoes(alteracoes, filtros), [alteracoes, filtros]);
  const papeis = useMemo(() => papeisDoHistorico(alteracoes), [alteracoes]);
  const contagens = useMemo(() => contarPorEstado(alteracoes), [alteracoes]);
  const carregado = lista.dados !== null;
  const paginaAtual = usePaginaDaLista(filtradas, filtros.pagina, carregado, mudarFiltros);
  const aberta = idAberta === null ? null : (alteracoes.find((alteracao) => alteracao.id === idAberta) ?? null);
  const indiceAberto = aberta ? filtradas.indexOf(aberta) : -1;

  const papelForaDaLista = carregado && filtros.papel !== null && !papeis.includes(filtros.papel);

  useEffect(() => {
    if (papelForaDaLista) mudarFiltros({ papel: null });
  }, [papelForaDaLista, mudarFiltros]);

  const abrir = (alteracao: AlteracaoDTO, rolar: boolean) => {
    setRolarAteAberta(rolar);
    setIdAberta(alteracao.id);
    const posicao = filtradas.indexOf(alteracao);
    if (posicao >= 0 && paginaDaPosicao(posicao) !== paginaAtual.pagina) mudarFiltros({ pagina: paginaDaPosicao(posicao) });
  };

  const percorrer = (sentido: SentidoDoPasso) => {
    const vizinha = filtradas[indiceAberto + sentido];
    if (indiceAberto < 0 || !vizinha) return;
    abrir(vizinha, true);
  };

  const limparFiltros = () => {
    setBusca('');
    mudarFiltros(semFiltrosAlteracoes());
  };

  const mudarPagina = (pagina: number) => {
    mudarFiltros({ pagina });
    topo.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  };

  const desfazer = (alteracao: AlteracaoDTO) => {
    if (!alteracao.inversas) return;
    alterar({ tipo: 'OPERACOES', operacoes: alteracao.inversas, origem: 'DESFAZER', desfaz: alteracao.id });
  };

  const capacidadeDeDesfazer = (alteracao: AlteracaoDTO) => {
    if (!alteracao.inversas || !estado.dados) return null;
    return capacidadeDasOperacoes(
      alteracao.inversas,
      { ator: estado.dados.papeis.papelDaConexao, papeis: estado.dados.papeis.papeis },
      estado.dados.indice,
    );
  };

  const linhaDaAberta = () =>
    idAberta === null ? null : (regiao.current?.querySelector<HTMLElement>(`[data-alteracao="${CSS.escape(idAberta)}"] button`) ?? null);

  return (
    <div className={estilos.blocos}>
      <Painel espacamento="nenhum" aria-labelledby="titulo-lista-alteracoes" aria-busy={lista.carregando}>
        <div className={estilos.topo} ref={topo}>
          <h2 className="visualmente-oculto" id="titulo-lista-alteracoes">
            Lista de alterações
          </h2>
          <BarraFiltrosAlteracoes
            busca={busca}
            filtros={filtros}
            papeis={papeis}
            aoDigitarBusca={setBusca}
            aoConfirmarBusca={() => mudarFiltros({ busca: buscaDigitada })}
            aoMudar={mudarFiltros}
          />
          <ResumoDaLista
            contagem={carregado ? resumirAlteracoes(alteracoes.length, filtradas.length, filtros) : ''}
            emEspera={lista.dados === null && lista.carregando}
            rotuloDosAtalhos="Alterações que pedem atenção"
            atalhos={[
              {
                chave: 'RECUSADA',
                icone: Ban,
                tom: 'erro',
                quantidade: contagens.RECUSADA,
                texto: pluralizar(contagens.RECUSADA, 'recusada pelo banco', 'recusadas pelo banco'),
                ativo: filtros.resultado === 'RECUSADA',
                aoAlternar: () => mudarFiltros({ resultado: filtros.resultado === 'RECUSADA' ? null : 'RECUSADA' }),
              },
            ]}
            mostrarLimpar={temFiltroAtivoAlteracoes(filtros) && filtradas.length > 0}
            aoLimpar={limparFiltros}
          />
        </div>

        <div ref={regiao}>
          <ConteudoAssincrono
            resultado={lista}
            esqueleto={<EsqueletoLinhaDoTempoAlteracoes linhas={LINHAS_DO_ESQUELETO} />}
            tituloErro="Não foi possível carregar as alterações"
          >
            {(dados) =>
              alteracoes.length === 0 ? (
                <EstadoVazio
                  icone={History}
                  titulo="Nenhuma alteração ainda"
                  descricao="Tudo o que o Quorum mudar nos papéis e nas permissões deste servidor aparece aqui, com quem fez, quando, os comandos e o desfazer."
                  acao={
                    <Botao variante="secundario" iconeDireita={ChevronRight} onClick={() => navegar(caminhos.usuariosPapeis)}>
                      Ir para Papéis
                    </Botao>
                  }
                />
              ) : filtradas.length === 0 ? (
                <SemResultado titulo="Nenhuma alteração encontrada" descricao={`Nenhuma das ${formatarNumero(alteracoes.length)} alterações corresponde aos filtros (${descreverFiltrosAlteracoes(filtros).join(', ')}).`} aoLimpar={limparFiltros} />
              ) : (
                <>
                  <LinhaDoTempoAlteracoes
                    alteracoes={paginaAtual.itens}
                    geradoEm={dados.geradoEm}
                    idAberta={idAberta}
                    rolarAteAberta={rolarAteAberta}
                    aoAbrir={(alteracao) => abrir(alteracao, false)}
                  />
                  <PaginacaoDaLista
                    pagina={paginaAtual}
                    total={filtradas.length}
                    rotulo="Páginas da lista de alterações"
                    aoMudar={mudarPagina}
                    className={estilos.paginacao}
                  />
                </>
              )
            }
          </ConteudoAssincrono>
        </div>
      </Painel>

      <DetalheAlteracao
        alteracao={aberta}
        todas={alteracoes}
        posicao={indiceAberto >= 0 ? indiceAberto + 1 : null}
        total={filtradas.length}
        capacidadeDeDesfazer={capacidadeDeDesfazer}
        aoDesfazer={desfazer}
        aoAbrirAlteracao={(id) => {
          const alvo = alteracoes.find((alteracao) => alteracao.id === id);
          if (alvo) abrir(alvo, true);
        }}
        aoPercorrer={percorrer}
        aoFechar={() => setIdAberta(null)}
        focoAoFechar={linhaDaAberta}
      />
    </div>
  );
}
