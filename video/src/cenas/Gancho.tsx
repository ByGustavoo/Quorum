import { Activity, Crosshair } from 'lucide-react';
import { AbsoluteFill, interpolate, interpolateColors } from 'remotion';
import { curvaEntradaSaida, estiloTransicaoCena, misturar, mola, progresso, usePasso } from '../animacao';
import { BarraProgresso, ComUnidade, Numero, Selo, SeloDesempenho, Sql } from '../componentes/Interface';
import { Sobretitulo } from '../componentes/Sobretitulo';
import { TextoRevelado } from '../componentes/TextoRevelado';
import { cenas, gancho, INDICE_PICO_GANCHO, SERIE_GANCHO } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const LARGURA_GRAFICO = 640;
const ALTURA_GRAFICO = 210;
const TETO = 2100;
const ESQUERDA_GRAFICO = 230;
const TOPO_GRAFICO = 470;

const LINHAS_ORIGEM = ['SELECT c.nome, count(p.id)', 'FROM clientes c', 'JOIN pedidos p ON p.cliente_id = c.id'];

const PONTOS = SERIE_GANCHO.map((valor, indice) => ({
  x: (indice / (SERIE_GANCHO.length - 1)) * LARGURA_GRAFICO,
  y: ALTURA_GRAFICO - (valor / TETO) * ALTURA_GRAFICO,
}));

function curva(): string {
  return PONTOS.map((ponto, indice) => {
    if (indice === 0) return `M${ponto.x} ${ponto.y}`;
    const anterior = PONTOS[indice - 1] ?? ponto;
    const meio = (anterior.x + ponto.x) / 2;
    return `C${meio} ${anterior.y} ${meio} ${ponto.y} ${ponto.x} ${ponto.y}`;
  }).join(' ');
}

const CURVA = curva();
const PICO = PONTOS[INDICE_PICO_GANCHO] ?? { x: 0, y: 0 };

const estiloTitulo = {
  fontFamily: fontes.titulo,
  fontSize: 84,
  fontWeight: 620,
  letterSpacing: '-0.035em',
  lineHeight: 1.05,
  color: cores.texto,
  textAlign: 'center' as const,
};

const estiloCartao = {
  position: 'absolute' as const,
  borderRadius: 22,
  background: cores.superficie,
  border: `1.5px solid ${cores.borda}`,
  boxShadow: '0 40px 80px -30px rgba(0, 0, 0, 0.85)',
  fontFamily: fontes.interface,
};

export function Gancho() {
  const passo = usePasso();
  const entradaGrafico = mola(passo, gancho.grafico - 6, 120, 17);
  const traco = progresso(passo, gancho.grafico, gancho.duracaoGrafico, (t) => t);
  const alerta = progresso(passo, gancho.alerta, 10);
  const rastreio = progresso(passo, gancho.rastreio, gancho.duracaoRastreio, curvaEntradaSaida);
  const origem = mola(passo, gancho.origem, 150, 15);
  const encontrada = passo >= gancho.origem + 4;
  const valorAtual = interpolate(traco * (SERIE_GANCHO.length - 1), SERIE_GANCHO.map((_, indice) => indice), [...SERIE_GANCHO], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const picoX = ESQUERDA_GRAFICO + 34 + PICO.x;
  const picoY = TOPO_GRAFICO + 112 + PICO.y;
  const destinoX = 1120;
  const destinoY = picoY;
  const caminhoRastreio = `M${picoX} ${picoY} L${destinoX} ${destinoY}`;

  return (
    <AbsoluteFill style={{ ...estiloTransicaoCena(passo, cenas.gancho.duracao) }}>
      <div style={{ position: 'absolute', top: 110, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <Sobretitulo texto="O PROBLEMA" inicio={gancho.titulo} />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <TextoRevelado inicio={gancho.titulo + 4} intervalo={2} trechos={[{ texto: 'O banco ficou lento.' }]} estilo={estiloTitulo} />
          <TextoRevelado inicio={gancho.titulo + 14} intervalo={2.5} trechos={[{ texto: 'Mas por quê?', cor: cores.erro }]} estilo={estiloTitulo} />
        </div>
      </div>

      <div
        style={{
          ...estiloCartao,
          left: ESQUERDA_GRAFICO,
          top: TOPO_GRAFICO,
          width: LARGURA_GRAFICO + 68,
          height: 370,
          opacity: entradaGrafico,
          transform: `translateY(${misturar(60, 0, entradaGrafico)}px)`,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '26px 34px 0' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, color: cores.textoSecundario }}>
              <Activity size={20} strokeWidth={2.1} /> Tempo médio de execução
            </span>
            <Numero tamanho={46} cor={interpolateColors(valorAtual, [800, 1300], [cores.texto, cores.erro])} unidade={valorAtual > 1000 ? 's' : 'ms'} estilo={{ minWidth: 220 }}>
              {valorAtual > 1000 ? (valorAtual / 1000).toFixed(2).replace('.', ',') : Math.round(valorAtual)}
            </Numero>
          </div>
          <div style={{ position: 'relative', marginTop: 4 }}>
            <span style={{ opacity: alerta * (encontrada ? 0 : 1), position: 'absolute', right: 0 }}>
              <Selo tom="erro" ponto tamanho={18}>Pico de latência</Selo>
            </span>
            <span style={{ opacity: encontrada ? progresso(passo, gancho.origem + 4, 8) : 0 }}>
              <Selo tom="sucesso" ponto tamanho={18}>Origem encontrada</Selo>
            </span>
          </div>
        </div>
        <svg width={LARGURA_GRAFICO} height={ALTURA_GRAFICO + 30} style={{ position: 'absolute', left: 34, top: 112, overflow: 'visible' }}>
          <defs>
            <linearGradient id="areaGancho" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={cores.grafico} stopOpacity={0.3} />
              <stop offset="1" stopColor={cores.grafico} stopOpacity={0} />
            </linearGradient>
            <clipPath id="revelarGancho">
              <rect x={-10} y={-60} width={(LARGURA_GRAFICO + 20) * traco} height={ALTURA_GRAFICO + 120} />
            </clipPath>
          </defs>
          {[0.25, 0.75].map((fracao) => (
            <line key={fracao} x1={0} x2={LARGURA_GRAFICO} y1={ALTURA_GRAFICO * fracao} y2={ALTURA_GRAFICO * fracao} stroke={cores.graficoGrade} strokeWidth={1.5} />
          ))}
          <g clipPath="url(#revelarGancho)">
            <path d={`${CURVA} L${LARGURA_GRAFICO} ${ALTURA_GRAFICO} L0 ${ALTURA_GRAFICO} Z`} fill="url(#areaGancho)" />
            <path d={CURVA} fill="none" stroke={cores.grafico} strokeWidth={3.5} strokeLinecap="round" />
          </g>
          <g opacity={alerta}>
            <line x1={PICO.x} x2={PICO.x} y1={PICO.y} y2={ALTURA_GRAFICO} stroke={cores.erro} strokeWidth={1.5} strokeDasharray="4 5" />
            <circle cx={PICO.x} cy={PICO.y} r={8 + 10 * ((passo - gancho.alerta) % 30) / 30} fill="none" stroke={cores.erro} strokeWidth={2} opacity={1 - ((passo - gancho.alerta) % 30) / 30} />
            <circle cx={PICO.x} cy={PICO.y} r={7} fill={cores.superficie} stroke={cores.erro} strokeWidth={3} />
            <text x={PICO.x - 16} y={PICO.y + 6} textAnchor="end" fill={cores.texto} style={{ fontFamily: fontes.numero, fontSize: 19, fontWeight: 600 }}>
              1,84
              <tspan dx={19 * 0.25}>s</tspan>
            </text>
          </g>
          <text x={0} y={ALTURA_GRAFICO + 28} fill={cores.textoTerciario} style={{ fontFamily: fontes.numero, fontSize: 16 }}>
            há 20 s
          </text>
          <text x={LARGURA_GRAFICO} y={ALTURA_GRAFICO + 28} textAnchor="end" fill={cores.textoTerciario} style={{ fontFamily: fontes.numero, fontSize: 16 }}>
            agora
          </text>
        </svg>
      </div>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}>
        <path d={caminhoRastreio} fill="none" stroke={cores.destaque} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - rastreio} strokeLinejoin="round" />
        <circle cx={misturar(picoX, destinoX, rastreio)} cy={destinoY} r={7} fill={cores.destaque} opacity={rastreio > 0 && rastreio < 1 ? 1 : 0} />
        <circle cx={destinoX} cy={destinoY} r={7} fill={cores.destaque} opacity={rastreio >= 1 ? 1 : 0} />
      </svg>

      <div
        style={{
          ...estiloCartao,
          left: destinoX + 14,
          top: destinoY - 84,
          width: 580,
          padding: '26px 30px',
          border: `1.5px solid ${cores.destaque}`,
          boxShadow: `0 0 0 6px rgba(91, 156, 255, ${0.12 * origem}), 0 40px 80px -30px rgba(0, 0, 0, 0.85)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          opacity: origem,
          transform: `translateX(${misturar(-40, 0, origem)}px) scale(${misturar(0.92, 1, origem)})`,
          transformOrigin: 'left center',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 20, color: cores.textoSecundario }}>
            <Crosshair size={20} strokeWidth={2.1} /> Origem do pico
          </span>
          <SeloDesempenho desempenho="LENTA" tamanho={17} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {LINHAS_ORIGEM.map((linha) => (
            <Sql key={linha} texto={linha} tamanho={21} />
          ))}
        </div>
        <div style={{ height: 1.5, background: cores.borda }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 18 }}>
          {[
            { valor: '62%', rotulo: 'do tempo total do banco', barra: true },
            { valor: <ComUnidade valor="1,84" unidade="s" />, rotulo: 'tempo médio', barra: false },
            { valor: '212', rotulo: 'execuções', barra: false },
          ].map(({ valor, rotulo, barra }, indice) => {
            const t = progresso(passo, gancho.metricas[indice] ?? 0, 12);
            return (
              <div key={rotulo} style={{ display: 'flex', flexDirection: 'column', gap: 4, opacity: t, transform: `translateY(${misturar(10, 0, t)}px)` }}>
                <Numero tamanho={26}>{valor}</Numero>
                <span style={{ fontSize: 16, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>{rotulo}</span>
                {barra ? (
                  <div style={{ marginTop: 6 }}>
                    <BarraProgresso valor={0.62 * progresso(passo, (gancho.metricas[0] ?? 0) + 4, 20)} cor={cores.destaque} altura={5} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 92, display: 'flex', justifyContent: 'center' }}>
        <TextoRevelado
          inicio={gancho.conclusao}
          intervalo={1.6}
          trechos={[{ texto: 'O Quorum rastreia cada pico até a consulta que o causou.' }]}
          estilo={{ fontFamily: fontes.interface, fontSize: 38, fontWeight: 500, letterSpacing: '-0.01em', color: cores.texto, whiteSpace: 'nowrap' }}
        />
      </div>
    </AbsoluteFill>
  );
}
