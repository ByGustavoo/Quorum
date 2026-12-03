import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { CampoSelecao, Dica } from '@/components/ui';
import type { OpcaoSelecao } from '@/components/ui';
import type { DirecaoOrdenacao } from '@/types';
import { formatarNumero, pluralizar } from '@/utils/formatacao';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './TabelaObjetos.module.css';

export interface ColunaOrdenavel<T extends string> {
  ordenacao: T;
  rotulo: string;
  rotuloOrdenacao: string;
}

export interface OrdenacaoDaTabela<T extends string> {
  ordenacao: T;
  direcao: DirecaoOrdenacao;
  aoAlternarOrdenacao: (ordenacao: T) => void;
  aoEscolherOrdenacao: (ordenacao: T) => void;
}

interface ColunaFixa {
  rotulo: string;
  classe: string | undefined;
}

interface MolduraOrdenavelProps<T extends string> extends OrdenacaoDaTabela<T> {
  id: string;
  legenda: string;
  colunaPrincipal: ColunaOrdenavel<T>;
  classeColunaPrincipal?: string;
  colunasFixas: ColunaFixa[];
  colunasOrdenaveis: ColunaOrdenavel<T>[];
  opcoesAntes?: OpcaoSelecao<T>[];
  children: ReactNode;
}

export const ESMAECIMENTO_DO_ESQUELETO = 0.6;

const SEM_OPCOES_ANTES: never[] = [];

interface BotaoOrdenarProps<T extends string> {
  coluna: ColunaOrdenavel<T>;
  ordenacao: T;
  direcao: DirecaoOrdenacao;
  aoAlternarOrdenacao: (ordenacao: T) => void;
}

function BotaoOrdenar<T extends string>({ coluna, ordenacao, direcao, aoAlternarOrdenacao }: BotaoOrdenarProps<T>) {
  const ativa = ordenacao === coluna.ordenacao;
  const Icone = !ativa ? ArrowUpDown : direcao === 'DESC' ? ArrowDown : ArrowUp;

  return (
    <button
      type="button"
      className={juntarClasses(estilos.ordenar, ativa && estilos.ordenarAtivo)}
      onClick={() => aoAlternarOrdenacao(coluna.ordenacao)}
    >
      {coluna.rotulo}
      <Icone size={14} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

function ordemAria(ativa: boolean, direcao: DirecaoOrdenacao) {
  if (!ativa) return 'none';
  return direcao === 'DESC' ? 'descending' : 'ascending';
}

export function MolduraOrdenavel<T extends string>({
  id,
  legenda,
  colunaPrincipal,
  classeColunaPrincipal = estilos.colunaVisao,
  colunasFixas,
  colunasOrdenaveis,
  opcoesAntes = SEM_OPCOES_ANTES,
  ordenacao,
  direcao,
  aoAlternarOrdenacao,
  aoEscolherOrdenacao,
  children,
}: MolduraOrdenavelProps<T>) {
  const opcoes = useMemo(
    () => [
      ...opcoesAntes,
      ...[colunaPrincipal, ...colunasOrdenaveis].map(({ ordenacao: valor, rotuloOrdenacao }) => ({ valor, rotulo: rotuloOrdenacao })),
    ],
    [opcoesAntes, colunaPrincipal, colunasOrdenaveis],
  );

  return (
    <div className={estilos.conteiner}>
      <CampoSelecao
        id={id}
        rotulo="Ordenar por"
        className={estilos.ordenacaoCompacta}
        opcoes={opcoes}
        valor={ordenacao}
        aoMudar={(escolhida) => escolhida && aoEscolherOrdenacao(escolhida)}
      />

      <table className={estilos.tabela}>
        <caption className="visualmente-oculto">{legenda}</caption>
        <thead>
          <tr>
            <th scope="col" className={classeColunaPrincipal} aria-sort={ordemAria(ordenacao === colunaPrincipal.ordenacao, direcao)}>
              <BotaoOrdenar coluna={colunaPrincipal} ordenacao={ordenacao} direcao={direcao} aoAlternarOrdenacao={aoAlternarOrdenacao} />
            </th>
            {colunasFixas.map(({ rotulo, classe }) => (
              <th key={rotulo} scope="col" className={classe}>
                {rotulo}
              </th>
            ))}
            {colunasOrdenaveis.map((coluna) => (
              <th
                key={coluna.ordenacao}
                scope="col"
                className={estilos.colunaNumerica}
                aria-sort={ordemAria(ordenacao === coluna.ordenacao, direcao)}
              >
                <BotaoOrdenar coluna={coluna} ordenacao={ordenacao} direcao={direcao} aoAlternarOrdenacao={aoAlternarOrdenacao} />
              </th>
            ))}
            <td className={estilos.colunaSeta} aria-hidden="true" />
          </tr>
        </thead>
        {children}
      </table>
    </div>
  );
}

interface CelulaDeSituacoesProps {
  selo: ReactNode;
  outras: string[];
  semSituacao?: string;
}

export function CelulaDeSituacoes({ selo, outras, semSituacao = 'Em dia' }: CelulaDeSituacoesProps) {
  if (!selo) return <span className={estilos.secundario}>{semSituacao}</span>;
  return (
    <span className={juntarClasses(estilos.celulaEmLinhas, estilos.alinhadaAoInicio)}>
      {selo}
      {outras.length > 0 ? (
        <Dica conteudo={outras.join(', ')}>
          <span className={estilos.textoSecundario}>
            e mais {formatarNumero(outras.length)} {pluralizar(outras.length, 'ponto', 'pontos')}
          </span>
        </Dica>
      ) : null}
    </span>
  );
}

export function NaoSeAplica() {
  return (
    <>
      <span className={estilos.vazio} aria-hidden="true">
        —
      </span>
      <span className="visualmente-oculto">Não se aplica</span>
    </>
  );
}
