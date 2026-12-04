import type { ReactNode } from 'react';
import { Activity, AlarmClock, ArrowUpRight, ChevronDown, CircleX, Plug, Timer, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { AbsoluteFill } from 'remotion';
import { chegada, contar, curvaEntradaSaida, estiloTransicaoCena, misturar, pressao, progresso, usePasso } from '../animacao';
import { Cursor } from '../componentes/Cursor';
import { IconeIndicador, Numero, Variacao, formatarInteiro, formatarNumero } from '../componentes/Interface';
import { JanelaApp } from '../componentes/JanelaApp';
import { Sobretitulo } from '../componentes/Sobretitulo';
import { TextoRevelado } from '../componentes/TextoRevelado';
import { cenas, dashboard } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const ATIVIDADE_24H = [11358, 9882, 8965, 9331, 8761, 8808, 10019, 10199, 10483, 11961, 14354, 19438, 22482, 32041, 37779, 38767, 38687, 42031, 34221, 29349, 24200, 17823, 14350, 11726];
const ATIVIDADE_7D = [
  91839, 52332, 109470, 232119, 95140, 30152, 62862, 117788, 52736, 28457, 58930, 130420, 53484, 54155, 106920, 212163, 89515, 51899, 111640, 229648, 87072, 57703,
  118281, 226178, 85208, 55096, 109570, 234815,
];
const HORAS = ['22:00', '00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'];
const DIAS = [
  { indice: 1, rotulo: 'Sex — 27/11' },
  { indice: 5, rotulo: 'Sáb — 28/11' },
  { indice: 9, rotulo: 'Dom — 29/11' },
  { indice: 13, rotulo: 'Seg — 30/11' },
  { indice: 17, rotulo: 'Ter — 01/12' },
  { indice: 21, rotulo: 'Qua — 02/12' },
  { indice: 25, rotulo: 'Qui — 03/12' },
];
const LARGURA_GRAFICO = 1100;
const INDICE_PICO_7D = 19;
const PONTEIRO_NO_PICO_7D = { x: 1380, y: 901 };
const ALTURA_GRAFICO = 168;
const OPCOES = [
  { rotulo: '1 h', largura: 52 },
  { rotulo: '24 h', largura: 62 },
  { rotulo: '7 dias', largura: 74 },
  { rotulo: '30 dias', largura: 82 },
];

function pontos(valores: readonly number[], teto: number) {
  return valores.map((valor, indice) => ({
    x: (indice / (valores.length - 1)) * LARGURA_GRAFICO,
    y: ALTURA_GRAFICO - (valor / teto) * ALTURA_GRAFICO,
  }));
}

const PONTOS_24H = pontos(ATIVIDADE_24H, 60000);
const PONTOS_7D = pontos(ATIVIDADE_7D, 300000);
const AMOSTRAS = 221;

function bezier(a: number, b: number, c: number, d: number, t: number): number {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
}

function amostrar(lista: { x: number; y: number }[]): number[] {
  return Array.from({ length: AMOSTRAS }, (_, indice) => {
    const x = (indice / (AMOSTRAS - 1)) * LARGURA_GRAFICO;
    const segmento = Math.min(Math.max(lista.findIndex((ponto) => ponto.x >= x), 1), lista.length - 1);
    const a = lista[segmento - 1] ?? { x: 0, y: 0 };
    const b = lista[segmento] ?? a;
    const meio = (a.x + b.x) / 2;
    let baixo = 0;
    let alto = 1;
    for (let volta = 0; volta < 32; volta += 1) {
      const t = (baixo + alto) / 2;
      if (bezier(a.x, meio, meio, b.x, t) < x) baixo = t;
      else alto = t;
    }
    return bezier(a.y, a.y, b.y, b.y, (baixo + alto) / 2);
  });
}

const ALTURAS_24H = amostrar(PONTOS_24H);
const ALTURAS_7D = amostrar(PONTOS_7D);

function tracado(transformacao: number): string {
  return ALTURAS_24H.map((altura, indice) => {
    const y = misturar(altura, ALTURAS_7D[indice] ?? altura, transformacao);
    return `${indice === 0 ? 'M' : 'L'}${((indice / (AMOSTRAS - 1)) * LARGURA_GRAFICO).toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
}

function saidaDaTroca(t: number): number {
  return Math.min(Math.max(t / 0.55, 0), 1);
}

function entradaDaTroca(t: number): number {
  return Math.min(Math.max((t - 0.45) / 0.55, 0), 1);
}

function Troca({ t, antes, depois, alinhar = 'start' }: { t: number; antes: ReactNode; depois: ReactNode; alinhar?: 'start' | 'end' }) {
  const saida = saidaDaTroca(t);
  const entrada = entradaDaTroca(t);
  return (
    <span style={{ display: 'inline-grid', justifyItems: alinhar }}>
      <span
        style={{
          gridArea: '1 / 1',
          opacity: 1 - saida,
          visibility: saida >= 1 ? 'hidden' : undefined,
          transform: saida > 0 ? `translateY(${-8 * saida}px)` : undefined,
          filter: saida > 0 && saida < 1 ? `blur(${2.5 * saida}px)` : undefined,
        }}
      >
        {antes}
      </span>
      <span
        style={{
          gridArea: '1 / 1',
          opacity: entrada,
          visibility: entrada <= 0 ? 'hidden' : undefined,
          transform: entrada < 1 ? `translateY(${8 * (1 - entrada)}px)` : undefined,
          filter: entrada > 0 && entrada < 1 ? `blur(${2.5 * (1 - entrada)}px)` : undefined,
        }}
      >
        {depois}
      </span>
    </span>
  );
}

interface Indicador {
  rotulo: string;
  icone: LucideIcon;
  tom: 'destaque' | 'aviso';
  link?: boolean;
  valor: (passo: number, t: number) => ReactNode;
  rodape: (passo: number, t: number) => ReactNode;
}

const legenda = 'em relação ao período anterior';

const indicadores: Indicador[] = [
  {
    rotulo: 'Consultas executadas',
    icone: Activity,
    tom: 'destaque',
    valor: (passo, t) => (
      <Troca
        t={t}
        antes={<Numero tamanho={38}>{formatarInteiro(contar(passo, dashboard.contagem, dashboard.duracaoContagem, 477015))}</Numero>}
        depois={<Numero tamanho={38} unidade="mi">2,9</Numero>}
      />
    ),
    rodape: (_, t) => <Troca t={t} antes={<Variacao percentual={-1.2} favoravel={false} tamanho={15} legenda={legenda} />} depois={<Variacao percentual={0.1} favoravel tamanho={15} legenda={legenda} />} />,
  },
  {
    rotulo: 'Tempo médio de execução',
    icone: Timer,
    tom: 'destaque',
    valor: (passo, t) => (
      <Troca
        t={t}
        antes={<Numero tamanho={38} unidade="ms">{formatarNumero(contar(passo, dashboard.contagem, dashboard.duracaoContagem, 39.9), 1)}</Numero>}
        depois={<Numero tamanho={38} unidade="ms">41,3</Numero>}
      />
    ),
    rodape: (_, t) => <Troca t={t} antes={<Variacao percentual={-2.8} favoravel tamanho={15} legenda={legenda} />} depois={<Variacao percentual={12.7} favoravel={false} tamanho={15} legenda={legenda} />} />,
  },
  {
    rotulo: 'Consultas lentas',
    icone: TriangleAlert,
    tom: 'aviso',
    link: true,
    valor: (passo) => <Numero tamanho={38}>{formatarInteiro(contar(passo, dashboard.contagem, dashboard.duracaoContagem, 3))}</Numero>,
    rodape: () => <span style={{ fontSize: 15, color: cores.textoSecundario }}>de 42 consultas distintas</span>,
  },
  {
    rotulo: 'Conexões ativas',
    icone: Plug,
    tom: 'destaque',
    link: true,
    valor: (passo, t) => <Troca t={t} antes={<Numero tamanho={38}>{formatarInteiro(contar(passo, dashboard.contagem, dashboard.duracaoContagem, 18))}</Numero>} depois={<Numero tamanho={38}>17</Numero>} />,
    rodape: (passo, t) => (
      <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, color: cores.textoSecundario }}>
        <span style={{ width: 70, height: 6, borderRadius: 3, background: cores.neutroSuave, overflow: 'hidden' }}>
          <span style={{ display: 'block', width: `${misturar(18, 17, t) * progresso(passo, dashboard.contagem, dashboard.duracaoContagem)}%`, height: '100%', background: cores.grafico }} />
        </span>
        de 100 permitidas
      </span>
    ),
  },
];

const estiloTitulo = {
  fontFamily: fontes.titulo,
  fontSize: 80,
  fontWeight: 620,
  letterSpacing: '-0.035em',
  lineHeight: 1.05,
  color: cores.texto,
};

function Periodo({ passo, t }: { passo: number; t: number }) {
  const lefts = OPCOES.reduce<number[]>((acumulado, _opcao, indice) => [...acumulado, indice === 0 ? 4 : (acumulado[indice - 1] ?? 0) + (OPCOES[indice - 1]?.largura ?? 0) + 2], []);
  const deslize = progresso(passo, dashboard.clique + 2, 12, curvaEntradaSaida);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', padding: 4, gap: 2, borderRadius: 11, background: cores.superficie, border: `1.5px solid ${cores.borda}` }}>
      <span
        style={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: misturar(lefts[1] ?? 0, lefts[2] ?? 0, deslize),
          width: misturar(OPCOES[1]?.largura ?? 0, OPCOES[2]?.largura ?? 0, deslize),
          borderRadius: 8,
          background: cores.segmentoAtivo,
        }}
      />
      {OPCOES.map(({ rotulo, largura }, indice) => {
        const ativo = t > 0.5 ? indice === 2 : indice === 1;
        return (
          <span
            key={rotulo}
            style={{
              position: 'relative',
              width: largura,
              textAlign: 'center',
              padding: '7px 0',
              fontSize: 16,
              fontWeight: ativo ? 600 : 500,
              color: ativo ? cores.texto : cores.textoSecundario,
              transform: indice === 2 ? `scale(${pressao(passo, dashboard.clique)})` : undefined,
            }}
          >
            {rotulo}
          </span>
        );
      })}
    </span>
  );
}

function Dica({ x, y, rotulo, valor, lado }: { x: number; y: number; rotulo: string; valor: string; lado: 'direita' | 'esquerda' }) {
  const largura = 262;
  return (
    <>
      <line x1={x} x2={x} y1={0} y2={ALTURA_GRAFICO} stroke={cores.graficoReferencia} strokeWidth={1.5} strokeDasharray="4 5" />
      <circle cx={x} cy={y} r={7} fill={cores.grafico} stroke={cores.superficie} strokeWidth={3} />
      <g transform={`translate(${lado === 'direita' ? x + 16 : x - 16 - largura} ${Math.max(y, 34)})`}>
        <rect x={0} y={-30} width={largura} height={62} rx={10} fill={cores.superficieElevada} stroke={cores.bordaForte} strokeWidth={1.5} />
        <text x={14} y={-8} fill={cores.textoSecundario} style={{ fontFamily: fontes.interface, fontSize: 14 }}>
          {rotulo}
        </text>
        <text x={14} y={20} fill={cores.texto} style={{ fontFamily: fontes.numero, fontSize: 18, fontWeight: 600 }}>
          {valor}
        </text>
      </g>
    </>
  );
}

export function Dashboard() {
  const passo = usePasso();
  const janela = chegada(passo, dashboard.janela, dashboard.duracaoJanela);
  const nitidez = progresso(passo, dashboard.janela, 18);
  const grafico = progresso(passo, dashboard.grafico, dashboard.duracaoGrafico);
  const troca = progresso(passo, dashboard.troca, dashboard.duracaoTroca, curvaEntradaSaida);
  const curvaAtual = tracado(troca);
  const pontosAtencao = progresso(passo, dashboard.pontos, 14);
  const pico24 = PONTOS_24H[17] ?? { x: 0, y: 0 };
  const pico7 = PONTOS_7D[INDICE_PICO_7D] ?? { x: 0, y: 0 };
  const dica24 = progresso(passo, dashboard.foco, 12) * (1 - progresso(passo, dashboard.clique, 8));
  const dica7 = progresso(passo, dashboard.foco7, 12);

  return (
    <AbsoluteFill style={{ ...estiloTransicaoCena(passo, cenas.dashboard.duracao) }}>
      <div style={{ position: 'absolute', top: 92, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <Sobretitulo texto="DASHBOARD" inicio={dashboard.titulo} />
        <div style={{ display: 'flex', gap: 22 }}>
          <TextoRevelado inicio={dashboard.titulo + 4} intervalo={2} trechos={[{ texto: 'O banco inteiro' }]} estilo={estiloTitulo} />
          <TextoRevelado inicio={dashboard.titulo + 10} intervalo={2.5} trechos={[{ texto: 'em uma tela só.', cor: cores.destaque }]} estilo={estiloTitulo} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 150, right: 150, top: 290, height: 860, perspective: 2400 }}>
        <div
          style={{
            width: '100%',
            height: '100%',
            opacity: Math.min(janela * 1.5, 1),
            transform: `translateY(${misturar(220, 0, janela)}px) rotateX(${misturar(26, 6, janela)}deg) scale(${misturar(0.9, 1, janela)})`,
            transformOrigin: '50% 0%',
            filter: nitidez < 1 ? `blur(${(1 - nitidez) * 10}px)` : undefined,
          }}
        >
          <JanelaApp ativo="Dashboard" revelarMenu={(indice) => progresso(passo, dashboard.janela + 6 + indice * 2, 12)}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 32, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>Dashboard</span>
                  <span style={{ fontSize: 17, color: cores.textoSecundario }}>
                    Como o banco se comportou <Troca t={troca} antes="nas últimas 24 horas." depois="nos últimos 7 dias." />
                  </span>
                </div>
                <Periodo passo={passo} t={troca} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderRadius: 14, background: cores.superficie, border: `1.5px solid ${cores.borda}`, opacity: pontosAtencao, transform: pontosAtencao >= 1 ? undefined : `translateY(${misturar(10, 0, pontosAtencao)}px)` }}>
                <span style={{ fontSize: 18, fontWeight: 600, color: cores.texto }}>Pontos de atenção</span>
                <span style={{ fontFamily: fontes.numero, fontSize: 14, fontWeight: 600, color: cores.aviso, background: cores.avisoSuave, padding: '2px 8px', borderRadius: 6 }}>2</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', borderRadius: 8, border: `1px solid ${cores.borda}`, fontSize: 15, color: cores.texto }}>
                  <CircleX size={16} color={cores.erro} /> Estrutura semanal: o último backup falhou
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', borderRadius: 8, border: `1px solid ${cores.borda}`, fontSize: 15, color: cores.texto }}>
                  <AlarmClock size={16} color={cores.aviso} /> Auditoria toda madrugada: backup atrasado
                </span>
                <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 15, color: cores.destaque }}>
                  Ver todos <ChevronDown size={15} />
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', borderRadius: 14, background: cores.superficie, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
                {indicadores.map(({ rotulo, icone, tom, valor, rodape, link }, indice) => {
                  const entrada = progresso(passo, dashboard.indicadores[indice] ?? 0, 16);
                  return (
                    <div
                      key={rotulo}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 12,
                        padding: '20px 22px',
                        borderLeft: indice === 0 ? 'none' : `1.5px solid ${cores.borda}`,
                        opacity: entrada,
                        transform: entrada >= 1 ? undefined : `translateY(${misturar(20, 0, entrada)}px)`,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 16, color: cores.texto }}>
                        <IconeIndicador icone={icone} tom={tom} tamanho={18} />
                        {rotulo}
                        {link ? <ArrowUpRight size={17} style={{ marginLeft: 'auto', color: cores.textoSecundario }} /> : null}
                      </span>
                      {valor(passo, troca)}
                      {rodape(passo, troca)}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '20px 24px', borderRadius: 14, background: cores.superficie, border: `1.5px solid ${cores.borda}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <span style={{ fontSize: 19, fontWeight: 600, color: cores.texto }}>Atividade das consultas</span>
                    <span style={{ fontSize: 15, color: cores.textoSecundario }}>
                      Consultas executadas <Troca t={troca} antes="nas últimas 24 horas" depois="nos últimos 7 dias" />
                    </span>
                  </div>
                  <span style={{ fontSize: 15, color: cores.destaque }}>
                    <Troca t={troca} alinhar="end" antes="Ver o resumo de ontem →" depois="Ver o resumo da semana passada →" />
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 14 }}>
                  <div style={{ position: 'relative', height: ALTURA_GRAFICO + 8, width: 58, fontFamily: fontes.numero, fontSize: 13, color: cores.textoTerciario, textAlign: 'right' }}>
                    {[
                      ['60 mil', '300 mil'],
                      ['40 mil', '200 mil'],
                      ['20 mil', '100 mil'],
                      ['0', '0'],
                    ].map(([antes, depois], indice) => (
                      <span key={indice} style={{ position: 'absolute', right: 0, top: (indice / 3) * ALTURA_GRAFICO - 4 }}>
                        <Troca t={troca} alinhar="end" antes={antes} depois={depois} />
                      </span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <svg width={LARGURA_GRAFICO} height={ALTURA_GRAFICO} style={{ overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="areaDashboard" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor={cores.grafico} stopOpacity={0.28} />
                          <stop offset="1" stopColor={cores.grafico} stopOpacity={0} />
                        </linearGradient>
                        <clipPath id="revelarDashboard">
                          <rect x={-10} y={-40} width={(LARGURA_GRAFICO + 20) * grafico} height={ALTURA_GRAFICO + 80} />
                        </clipPath>
                      </defs>
                      {[0, 1 / 3, 2 / 3, 1].map((fracao) => (
                        <line key={fracao} x1={0} x2={LARGURA_GRAFICO} y1={ALTURA_GRAFICO * fracao} y2={ALTURA_GRAFICO * fracao} stroke={cores.graficoGrade} strokeWidth={1.5} />
                      ))}
                      <g clipPath="url(#revelarDashboard)">
                        <path d={`${curvaAtual} L${LARGURA_GRAFICO} ${ALTURA_GRAFICO} L0 ${ALTURA_GRAFICO} Z`} fill="url(#areaDashboard)" />
                        <path d={curvaAtual} fill="none" stroke={cores.grafico} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                      </g>
                      {dica24 > 0 ? (
                        <g opacity={dica24}>
                          <Dica x={pico24.x} y={pico24.y} rotulo="03/12, a partir de 15:00" valor="42.031 consultas" lado="direita" />
                        </g>
                      ) : null}
                      {dica7 > 0 ? (
                        <g opacity={dica7}>
                          <Dica x={pico7.x} y={pico7.y} rotulo="Ter — 01/12, a partir de 12:00" valor="229.648 consultas" lado="direita" />
                        </g>
                      ) : null}
                    </svg>
                    <div style={{ position: 'relative', height: 18, width: LARGURA_GRAFICO, fontFamily: fontes.numero, fontSize: 13, color: cores.textoTerciario }}>
                      <span style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'space-between', opacity: 1 - saidaDaTroca(troca) }}>
                        {HORAS.map((hora) => (
                          <span key={hora}>{hora}</span>
                        ))}
                      </span>
                      {DIAS.map(({ indice, rotulo }) => (
                        <span key={rotulo} style={{ position: 'absolute', top: 0, left: (indice / 27) * LARGURA_GRAFICO, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: entradaDaTroca(troca) }}>
                          {rotulo}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </JanelaApp>
        </div>
      </div>
      <Cursor de={{ x: 1420, y: 760 }} paradas={[{ x: 1601, y: 452, clique: dashboard.clique }, { ...PONTEIRO_NO_PICO_7D, clique: dashboard.foco7, semClique: true }]} />
      <AbsoluteFill style={{ background: `linear-gradient(to bottom, transparent 84%, ${cores.fundo} 100%)`, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
}
