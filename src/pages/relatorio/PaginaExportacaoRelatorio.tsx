import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { FileX2 } from 'lucide-react';
import { ehErroApi } from '@/api/tratamentoErros';
import { PainelSemConexao } from '@/components/conexao/PainelSemConexao';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { BarraPeriodo } from '@/components/relatorio/BarraPeriodo';
import { OpcoesExportacao } from '@/components/relatorio/OpcoesExportacao';
import { EsqueletoPrevia, PreviaExportacao } from '@/components/relatorio/PreviaExportacao';
import { EstadoErro, EstadoVazio, Painel } from '@/components/ui';
import { useDadosAssincronos } from '@/hooks/useDadosAssincronos';
import { usePeriodoRelatorio } from '@/hooks/relatorio/usePeriodoRelatorio';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import type { ConexaoDTO, ResumoRelatorioDTO } from '@/types';
import { useSessaoEncerrada } from '@/hooks/conexao/useSessaoEncerrada';
import { useConexao } from '@/providers/ProvedorConexao';
import type { SituacaoConexao } from '@/providers/ProvedorConexao';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import {
  blocosExportacao,
  contarLinhas,
  gerarArquivos,
  gerarTextoParaColar,
} from '@/constants/relatorio/exportacaoRelatorio';
import type { BlocoExportacao, FormatoExportacao, PadraoNumerico } from '@/constants/relatorio/exportacaoRelatorio';
import { periodoNaFrase } from '@/constants/relatorio/periodoRelatorio';
import { caminhos } from '@/routes/caminhos';
import { relatorioService } from '@/services';
import { baixarArquivos } from '@/utils/download';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './PaginaExportacaoRelatorio.module.css';

const TITULO = 'Exportação';

function descreverSemConexao(situacao: SituacaoConexao): string {
  if (situacao === 'DESCONECTADA') return 'Conecte um banco para exportar o resumo de um período.';
  if (situacao === 'INDISPONIVEL') return 'O Quorum não conseguiu confirmar a conexão com o banco.';
  return 'Preparando a conexão com o banco.';
}

export default function PaginaExportacaoRelatorio() {
  useTituloDocumento('Relatórios: Exportação');
  const { situacao, conexao } = useConexao();

  if (!conexao) {
    return (
      <>
        <CabecalhoPagina titulo={TITULO} descricao={descreverSemConexao(situacao)} />
        <PainelSemConexao />
      </>
    );
  }

  return <ExportacaoConectada key={conexao.id} conexao={conexao} />;
}

function ExportacaoConectada({ conexao }: { conexao: ConexaoDTO }) {
  const { periodo, hoje, mudarPeriodo } = usePeriodoRelatorio(caminhos.relatoriosExportacao);
  const [blocos, setBlocos] = useState<BlocoExportacao[]>(blocosExportacao);
  const [formato, setFormato] = useState<FormatoExportacao>('CSV');
  const [padrao, setPadrao] = useState<PadraoNumerico>('BRASILEIRO');

  const resumo = useDadosAssincronos((signal) => relatorioService.buscarResumo(periodo, signal), [periodo]);
  const sessaoEncerrada = ehErroApi(resumo.erro, 'NAO_AUTORIZADO');
  useSessaoEncerrada(sessaoEncerrada);
  const trocandoDePeriodo =
    resumo.dados !== null &&
    (resumo.dados.granularidade !== periodo.granularidade || resumo.dados.inicio !== periodo.inicio);
  const esperandoDados = resumo.dados === null || trocandoDePeriodo;

  return (
    <>
      <CabecalhoPagina
        titulo={TITULO}
        descricao={`O resumo ${periodoNaFrase(periodo)}, como arquivo ou como tabela.`}
      />

      <div className={estilos.blocos}>
        <BarraPeriodo periodo={periodo} hoje={hoje} aoMudar={mudarPeriodo} />

        <div className={estilos.conteudo} aria-busy={resumo.carregando}>
          {resumo.dados === null && resumo.erro ? (
            <EstadoErro
              compacto
              titulo="Não foi possível carregar o resumo para exportar"
              erro={resumo.erro}
              aoTentarNovamente={resumo.recarregar}
              tentando={resumo.carregando}
            />
          ) : (
            <CorpoExportacao
              dados={resumo.dados}
              conexao={conexao}
              esperandoDados={esperandoDados}
              imediato={trocandoDePeriodo}
              atualizando={resumo.carregando && !esperandoDados}
              blocos={blocos}
              formato={formato}
              padrao={padrao}
              aoMudarBlocos={setBlocos}
              aoMudarFormato={setFormato}
              aoMudarPadrao={setPadrao}
            />
          )}
        </div>
      </div>
    </>
  );
}

interface CorpoExportacaoProps {
  dados: ResumoRelatorioDTO | null;
  conexao: ConexaoDTO;
  esperandoDados: boolean;
  imediato: boolean;
  atualizando: boolean;
  blocos: BlocoExportacao[];
  formato: FormatoExportacao;
  padrao: PadraoNumerico;
  aoMudarBlocos: (blocos: BlocoExportacao[]) => void;
  aoMudarFormato: (formato: FormatoExportacao) => void;
  aoMudarPadrao: (padrao: PadraoNumerico) => void;
}

function CorpoExportacao({
  dados,
  conexao,
  esperandoDados,
  imediato,
  atualizando,
  blocos,
  formato,
  padrao,
  aoMudarBlocos,
  aoMudarFormato,
  aoMudarPadrao,
}: CorpoExportacaoProps) {
  const notificacoes = useNotificacoes();
  const [nomeAberto, setNomeAberto] = useState<string | null>(null);

  const arquivos = useMemo(
    () =>
      dados
        ? gerarArquivos(dados, {
            blocos,
            formato,
            padrao,
            nomeConexao: conexao.nome,
            simulada: conexao.simulada,
            geradoEm: new Date().toISOString(),
          })
        : [],
    [dados, blocos, formato, padrao, conexao.nome, conexao.simulada],
  );

  const linhasPorBloco = useMemo(
    () =>
      dados
        ? (Object.fromEntries(blocosExportacao.map((bloco) => [bloco, contarLinhas(dados, bloco)])) as Record<
            BlocoExportacao,
            number
          >)
        : null,
    [dados],
  );

  if (!esperandoDados && dados !== null && dados.indicadores.totalConsultas <= 0) {
    return (
      <Painel className={juntarClasses(estilos.regiao, atualizando && estilos.atualizando)}>
        <EstadoVazio
          icone={FileX2}
          titulo="Nada para exportar neste período"
          descricao="O banco não registrou consultas neste intervalo. Escolha outro período para gerar o arquivo."
        />
      </Painel>
    );
  }

  const baixar = () => {
    if (esperandoDados) return;
    void baixarArquivos(arquivos);
    const [primeiro] = arquivos;
    if (arquivos.length === 1 && primeiro) {
      notificacoes.sucesso('Arquivo gerado!', `${primeiro.nome} foi para os downloads do navegador.`);
      return;
    }
    notificacoes.sucesso(
      `${arquivos.length} arquivos gerados!`,
      'Eles foram para os downloads do navegador. Se só o primeiro chegar, permita vários downloads para este site.',
    );
  };

  return (
    <div
      className={juntarClasses(estilos.colunas, estilos.regiao, atualizando && estilos.atualizando)}
      style={imediato ? ({ '--espera-esqueleto': '0ms' } as CSSProperties) : undefined}
    >
      <OpcoesExportacao
        blocos={blocos}
        formato={formato}
        padrao={padrao}
        linhasPorBloco={linhasPorBloco}
        quantidadeArquivos={arquivos.length}
        carregando={esperandoDados}
        aoMudarBlocos={aoMudarBlocos}
        aoMudarFormato={aoMudarFormato}
        aoMudarPadrao={aoMudarPadrao}
        aoBaixar={baixar}
        textoParaColar={(bloco) => (dados ? gerarTextoParaColar(dados, bloco, padrao, conexao.simulada) : '')}
      />
      {esperandoDados ? (
        <>
          <span className="visualmente-oculto" role="status">
            Carregando o resumo para exportar…
          </span>
          <EsqueletoPrevia variosArquivos={formato === 'CSV' && blocos.length > 1} />
        </>
      ) : (
        <PreviaExportacao arquivos={arquivos} nomeAberto={nomeAberto} aoAbrir={setNomeAberto} />
      )}
    </div>
  );
}
