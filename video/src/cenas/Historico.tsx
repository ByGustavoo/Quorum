import { Activity, Clock, Copy, Network, Timer } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { contar, entradaItem, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Botao, IconeIndicador, Numero, Selo, SeloDesempenho, Sql, Variacao, formatarInteiro, formatarNumero } from '../componentes/Interface';
import { cenas, historico } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const horas = [
  { hora: '22:00', execucoes: 520, medio: 236 },
  { hora: '23:00', execucoes: 420, medio: 235 },
  { hora: '00:00', execucoes: 330, medio: 231 },
  { hora: '01:00', execucoes: 260, medio: 227 },
  { hora: '02:00', execucoes: 220, medio: 225 },
  { hora: '03:00', execucoes: 210, medio: 224 },
  { hora: '04:00', execucoes: 260, medio: 226 },
  { hora: '05:00', execucoes: 420, medio: 229 },
  { hora: '06:00', execucoes: 700, medio: 233 },
  { hora: '07:00', execucoes: 1050, medio: 236 },
  { hora: '08:00', execucoes: 1300, medio: 238 },
  { hora: '09:00', execucoes: 1317, medio: 240 },
  { hora: '10:00', execucoes: 1515, medio: 260 },
  { hora: '11:00', execucoes: 1276, medio: 285 },
  { hora: '12:00', execucoes: 1497, medio: 310 },
  { hora: '13:00', execucoes: 2054, medio: 323 },
  { hora: '14:00', execucoes: 2047, medio: 304 },
  { hora: '15:00', execucoes: 2513, medio: 321 },
  { hora: '16:00', execucoes: 1827, medio: 307 },
  { hora: '17:00', execucoes: 1178, medio: 272 },
  { hora: '18:00', execucoes: 1004, medio: 271 },
  { hora: '19:00', execucoes: 782, medio: 236 },
  { hora: '20:00', execucoes: 609, medio: 237 },
  { hora: '21:00', execucoes: 542, medio: 237 },
];

const LARGURA = 860;
const ALTURA = 200;
const TETO_EXECUCOES = 3000;
const PISO_MEDIO = 150;
const TETO_MEDIO = 400;
const PASSO_X = LARGURA / horas.length;

const PONTOS = horas.map(({ medio }, indice) => ({
  x: PASSO_X * (indice + 0.5),
  y: ALTURA - ((medio - PISO_MEDIO) / (TETO_MEDIO - PISO_MEDIO)) * ALTURA,
}));

const LINHA = PONTOS.map((ponto, indice) => `${indice === 0 ? 'M' : 'L'}${ponto.x} ${ponto.y}`).join(' ');

interface Indicador {
  rotulo: string;
  icone: LucideIcon;
  valor: number;
  casas: number;
  unidade?: string;
  rodape: JSX.Element;
}

const indicadores: Indicador[] = [
  { rotulo: 'Execuções', icone: Activity, valor: 23851, casas: 0, rodape: <Variacao percentual={-1.2} favoravel={false} tamanho={14} /> },
  { rotulo: 'Tempo médio', icone: Timer, valor: 275, casas: 0, unidade: 'ms', rodape: <Variacao percentual={-2.8} favoravel tamanho={14} /> },
  { rotulo: 'Tempo máximo', icone: Network, valor: 457, casas: 0, unidade: 'ms', rodape: <span style={{ fontSize: 14, color: cores.textoSecundario }}>Em 03/12, às 12:00</span> },
  { rotulo: 'Tempo total', icone: Clock, valor: 1.8, casas: 1, unidade: 'h', rodape: <span style={{ fontSize: 14, color: cores.textoSecundario }}>34,4% do tempo do banco</span> },
];

export function Historico() {
  const passo = usePasso();
  const linha = progresso(passo, historico.linha, historico.duracaoLinha, (t) => t);
  const marcas = progresso(passo, historico.pico, 12);
  const lento = PONTOS[15] ?? { x: 0, y: 0 };

  return (
    <CenaDividida
      duracao={cenas.historico.duracao}
      ladoTexto="direita"
      sobretitulo="CONSULTAS SQL › HISTÓRICO"
      titulo="A vida de"
      tituloDestaque="uma consulta."
      subtitulo="Execuções e tempo médio hora a hora, com o intervalo mais lento e o de maior volume marcados."
      inicioTitulo={historico.titulo}
      inicioCartao={historico.cartao}
      larguraTexto={560}
    >
      <Cartao estilo={{ width: 960, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 20, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 20px', borderRadius: 14, background: cores.superficieSuave, border: `1.5px solid ${cores.borda}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Selo tamanho={14}>SELECT</Selo>
            <SeloDesempenho desempenho="MODERADA" tamanho={14} />
            <span style={{ marginLeft: 'auto', fontSize: 15, color: cores.textoSecundario }}>Consulta 1 de 42 por peso</span>
            <Botao icone={Copy} tamanho={14}>Copiar</Botao>
          </div>
          <Sql texto="SELECT id, email FROM usuarios WHERE lower(email) = lower($1)" tamanho={20} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {indicadores.map(({ rotulo, icone, valor, casas, unidade, rodape }, indice) => {
            const atual = contar(passo, historico.contagem, historico.duracaoContagem, valor);
            return (
              <div key={rotulo} style={{ display: 'flex', flexDirection: 'column', gap: 9, padding: '16px 18px', borderRadius: 14, border: `1.5px solid ${cores.borda}`, ...entradaItem(passo, historico.indicadores[indice] ?? 0) }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: cores.texto }}>
                  <IconeIndicador icone={icone} tamanho={15} />
                  {rotulo}
                </span>
                <Numero tamanho={32} unidade={unidade}>{casas > 0 ? formatarNumero(atual, casas) : formatarInteiro(atual)}</Numero>
                {rodape}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, color: cores.textoSecundario }}>
            <span>Execuções e tempo médio da consulta em cada hora</span>
            <span style={{ display: 'flex', gap: 18 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(59, 130, 246, 0.45)' }} /> Execuções
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 16, height: 3, borderRadius: 2, background: cores.aviso }} /> Tempo médio
              </span>
            </span>
          </div>
          <div style={{ position: 'relative', width: LARGURA, height: ALTURA, borderBottom: `1.5px solid ${cores.borda}` }}>
            {horas.map(({ hora, execucoes }, indice) => {
              const t = progresso(passo, historico.barras + indice * historico.intervaloBarras, historico.duracaoBarra);
              const maior = indice === 17;
              return (
                <div
                  key={hora}
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: PASSO_X * indice + PASSO_X * 0.2,
                    width: PASSO_X * 0.6,
                    height: (execucoes / TETO_EXECUCOES) * ALTURA * t,
                    borderRadius: '5px 5px 0 0',
                    background: maior && marcas > 0 ? `rgba(59, 130, 246, ${misturar(0.45, 0.95, marcas)})` : 'rgba(59, 130, 246, 0.45)',
                  }}
                />
              );
            })}
            <svg width={LARGURA} height={ALTURA} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
              <defs>
                <clipPath id="revelarHistorico">
                  <rect x={0} y={-40} width={LARGURA * linha} height={ALTURA + 80} />
                </clipPath>
              </defs>
              <g clipPath="url(#revelarHistorico)">
                <path d={LINHA} fill="none" stroke={cores.aviso} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
                {PONTOS.map((ponto, indice) => (
                  <circle key={indice} cx={ponto.x} cy={ponto.y} r={4} fill={cores.superficie} stroke={cores.aviso} strokeWidth={2.5} />
                ))}
              </g>
              <g opacity={marcas}>
                <circle cx={lento.x} cy={lento.y} r={8} fill={cores.aviso} stroke={cores.superficie} strokeWidth={3} />
                <text x={lento.x} y={lento.y - 18} textAnchor="middle" fill={cores.texto} style={{ fontFamily: fontes.numero, fontSize: 16, fontWeight: 600 }}>
                  Pico: 323 ms
                </text>
              </g>
            </svg>
            <span style={{ position: 'absolute', left: PASSO_X * 17.5, bottom: (2513 / TETO_EXECUCOES) * ALTURA + 10, transform: `translate(-50%, ${misturar(8, 0, marcas)}px)`, opacity: marcas }}>
              <Selo tom="destaque" tamanho={13}>Mais execuções</Selo>
            </span>
          </div>
          <div style={{ display: 'flex', width: LARGURA, fontFamily: fontes.numero, fontSize: 13, color: cores.textoTerciario }}>
            {horas.map(({ hora }, indice) => (
              <span key={hora} style={{ width: PASSO_X, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'visible', display: 'flex', justifyContent: 'center' }}>{indice % 2 === 0 ? hora : ''}</span>
            ))}
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
