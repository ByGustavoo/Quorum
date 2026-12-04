import type { ReactNode } from 'react';
import { ArrowLeftRight, ArrowUpRight, Minus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { entradaItem, mola, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { ComUnidade, Numero, Selo, Variacao } from '../componentes/Interface';
import { cenas, comparacao } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const periodos = [
  { rotulo: 'Período', datas: '23 a 29 de novembro de 2026', selo: 'Mais recente', tracejado: false },
  { rotulo: 'Comparar com', datas: '16 a 22 de novembro de 2026', selo: 'Semana anterior', tracejado: true },
];

function Mudanca({ icone: Icone, cor, children }: { icone: LucideIcon; cor: string; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: cor, fontSize: 15 }}>
      <Icone size={15} strokeWidth={2.4} />
      {children}
    </span>
  );
}

const indicadores = [
  {
    rotulo: 'Consultas executadas',
    valor: '2,9',
    unidade: 'mi',
    variacao: <Variacao percentual={3.4} favoravel tamanho={15} />,
    antes: (
      <>
        <ComUnidade valor="2,8" unidade="mi" /> em 16/11 a 22/11
      </>
    ),
  },
  {
    rotulo: 'Tempo médio de execução',
    valor: '36,7',
    unidade: 'ms',
    variacao: <Variacao percentual={-11.1} favoravel tamanho={15} />,
    antes: (
      <>
        <ComUnidade valor="41,3" unidade="ms" /> em 16/11 a 22/11
      </>
    ),
  },
  {
    rotulo: 'Consultas lentas',
    valor: '3',
    unidade: undefined,
    variacao: (
      <Mudanca icone={Minus} cor={cores.textoSecundario}>
        Sem mudança
      </Mudanca>
    ),
    antes: '3 em 16/11 a 22/11',
  },
  {
    rotulo: 'Pico de conexões',
    valor: '46',
    unidade: undefined,
    variacao: (
      <Mudanca icone={ArrowUpRight} cor={cores.erro}>
        <span style={{ fontFamily: fontes.numero, fontWeight: 600 }}>
          <span style={{ marginRight: 15 * 0.2 }}>+</span>1
        </span>
      </Mudanca>
    ),
    antes: '45 em 16/11 a 22/11',
  },
];

const dias = [
  { rotulo: 'Seg', atual: 475054, anterior: 446880 },
  { rotulo: 'Ter', atual: 510822, anterior: 445421 },
  { rotulo: 'Qua', atual: 476438, anterior: 457894 },
  { rotulo: 'Qui', atual: 511222, anterior: 469218 },
  { rotulo: 'Sex', atual: 454633, anterior: 501712 },
  { rotulo: 'Sáb', atual: 261946, anterior: 254832 },
  { rotulo: 'Dom', atual: 247218, anterior: 263737 },
];

const ALTURA = 170;
const TETO = 600000;

export function Comparacao() {
  const passo = usePasso();
  const troca = mola(passo, comparacao.troca, 200, 14);

  return (
    <CenaDividida
      duracao={cenas.comparacao.duracao}
      ladoTexto="direita"
      sobretitulo="RELATÓRIOS › COMPARAÇÃO"
      titulo="Duas semanas,"
      tituloDestaque="lado a lado."
      subtitulo="Indicadores, evolução dia a dia e as consultas que mais pioraram e mais melhoraram de um período para o outro."
      inicioTitulo={comparacao.titulo}
      inicioCartao={comparacao.cartao}
      larguraTexto={600}
    >
      <Cartao estilo={{ width: 940, padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 24, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {periodos.map(({ rotulo, datas, selo, tracejado }, indice) => (
            <div key={rotulo} style={{ display: 'contents' }}>
              {indice === 1 ? (
                <span style={{ display: 'flex', padding: 10, borderRadius: 10, border: `1.5px solid ${cores.bordaForte}`, color: cores.textoSecundario, transform: `rotate(${troca * 180}deg)` }}>
                  <ArrowLeftRight size={20} />
                </span>
              ) : null}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, padding: '16px 20px', borderRadius: 14, background: cores.superficieSuave, border: `1.5px solid ${cores.borda}`, ...entradaItem(passo, comparacao.periodos[indice] ?? 0) }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: cores.textoSecundario }}>
                  <span style={{ width: 22, borderTop: `3px ${tracejado ? 'dashed' : 'solid'} ${tracejado ? cores.graficoReferencia : cores.grafico}` }} />
                  {rotulo}
                </span>
                <span style={{ fontSize: 19, fontWeight: 600, color: cores.texto, whiteSpace: 'nowrap' }}>{datas}</span>
                <Selo tom={indice === 0 ? 'destaque' : 'neutro'} tamanho={14} estilo={{ alignSelf: 'flex-start' }}>{selo}</Selo>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
          {indicadores.map(({ rotulo, valor, unidade, variacao, antes }, indice) => (
            <div key={rotulo} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '16px 18px', borderLeft: indice === 0 ? 'none' : `1.5px solid ${cores.borda}`, ...entradaItem(passo, comparacao.indicadores[indice] ?? 0) }}>
              <span style={{ fontSize: 15, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>{rotulo}</span>
              <Numero tamanho={32} unidade={unidade}>{valor}</Numero>
              {variacao}
              <span style={{ fontFamily: fontes.numero, fontSize: 13, color: cores.textoTerciario, whiteSpace: 'nowrap' }}>{antes}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: cores.textoSecundario }}>
            <span>Consultas executadas em cada dia</span>
            <span style={{ display: 'flex', gap: 18 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, background: cores.grafico }} /> 23/11 a 29/11
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, background: cores.graficoReferencia, opacity: 0.55 }} /> 16/11 a 22/11
              </span>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: ALTURA, borderBottom: `1.5px solid ${cores.borda}` }}>
            {dias.map(({ rotulo, atual, anterior }, indice) => {
              const t = progresso(passo, comparacao.barras + indice * comparacao.intervaloBarras, comparacao.duracaoBarra);
              return (
                <div key={rotulo} style={{ display: 'flex', alignItems: 'flex-end', gap: 5 }}>
                  <span style={{ width: 30, height: (atual / TETO) * ALTURA * t, borderRadius: '5px 5px 0 0', background: cores.grafico }} />
                  <span style={{ width: 30, height: (anterior / TETO) * ALTURA * t, borderRadius: '5px 5px 0 0', background: 'rgba(143, 143, 143, 0.45)' }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', fontFamily: fontes.numero, fontSize: 14, color: cores.textoTerciario }}>
            {dias.map(({ rotulo }) => (
              <span key={rotulo} style={{ width: 65, textAlign: 'center' }}>{rotulo}</span>
            ))}
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
