import { AbsoluteFill, interpolate, random } from 'remotion';
import { curvaEntradaSaida, progresso, usePasso } from '../animacao';
import { abertura, ALTURA, cenas, DURACAO_TOTAL, LARGURA, ordemCenas } from '../linhaDoTempo';
import type { NomeCena } from '../linhaDoTempo';
import { cores } from '../tema';

const VELOCIDADE_ONDA = 1.5;
const LARGURA_TRILHA = LARGURA + Math.ceil(DURACAO_TOTAL * VELOCIDADE_ONDA) + 200;
const BASE_ONDA = 955;
const PASSO_GRADE = 30;

interface Saliencia {
  centro: number;
  altura: number;
  largura: number;
}

function gerarSaliencias(): Saliencia[] {
  const saliencias: Saliencia[] = [];
  let x = 60;
  let indice = 0;
  while (x < LARGURA_TRILHA) {
    const sorteio = random(`onda-${indice}`);
    const pico = random(`pico-${indice}`) > 0.6;
    saliencias.push({
      centro: x,
      altura: pico ? 50 + sorteio * 100 : 14 + sorteio * 28,
      largura: pico ? 24 + random(`largura-${indice}`) * 36 : 40 + random(`largura-${indice}`) * 70,
    });
    x += 70 + random(`espaco-${indice}`) * 170;
    indice += 1;
  }
  return saliencias;
}

const SALIENCIAS = gerarSaliencias();

function alturaLinha(x: number): number {
  let y = BASE_ONDA - 10 - 4 * Math.sin(x / 47 + 0.7) - 2.5 * Math.sin(x / 19 + 2.1);
  for (const { centro, altura, largura } of SALIENCIAS) {
    const distancia = x - centro;
    if (Math.abs(distancia) > largura * 4) continue;
    y -= altura * Math.exp(-(distancia * distancia) / (2 * largura * largura));
  }
  return Math.max(y, BASE_ONDA - 175);
}

function caminho(): string {
  const pontos: string[] = [];
  for (let x = 0; x <= LARGURA_TRILHA; x += 5) pontos.push(`${pontos.length === 0 ? 'M' : 'L'}${x} ${alturaLinha(x).toFixed(1)}`);
  return pontos.join(' ');
}

const LINHA = caminho();
const AREA = `${LINHA} L${LARGURA_TRILHA} 1120 L0 1120 Z`;

type Direcao = 'DIREITA' | 'ESQUERDA' | 'DESCE' | 'SOBE';

const DIRECOES: Direcao[] = ['DIREITA', 'ESQUERDA', 'DESCE', 'SOBE'];
const VAGAS_COMETAS = 5;
const LIMITE_COMETAS = Math.round(ALTURA * 0.7);
const COMPRIMENTO_COMETA = 190;

interface Cometa {
  direcao: Direcao;
  trilha: number;
  inicio: number;
  duracao: number;
}

function cometaDaVaga(vaga: number, passo: number): Cometa | null {
  let inicio = 30 + random(`atraso-${vaga}`) * 160;
  for (let ordem = 0; ordem < 80; ordem += 1) {
    const semente = `${vaga}-${ordem}`;
    const direcao = DIRECOES[Math.floor(random(`direcao-${semente}`) * DIRECOES.length)] ?? 'DIREITA';
    const horizontal = direcao === 'DIREITA' || direcao === 'ESQUERDA';
    const percurso = (horizontal ? LARGURA : LIMITE_COMETAS) + COMPRIMENTO_COMETA * 2;
    const duracao = percurso / (7 + random(`velocidade-${semente}`) * 6);
    if (passo < inicio) return null;
    if (passo <= inicio + duracao) {
      const vagasTrilha = Math.floor((horizontal ? LIMITE_COMETAS : LARGURA) / PASSO_GRADE);
      return { direcao, trilha: Math.floor(random(`trilha-${semente}`) * vagasTrilha), inicio, duracao };
    }
    inicio += duracao + 40 + random(`pausa-${semente}`) * 140;
  }
  return null;
}

function TrilhaCometa({ cometa, passo }: { cometa: Cometa; passo: number }) {
  const { direcao, trilha, inicio, duracao } = cometa;
  const horizontal = direcao === 'DIREITA' || direcao === 'ESQUERDA';
  const extensao = horizontal ? LARGURA : LIMITE_COMETAS;
  const percurso = extensao + COMPRIMENTO_COMETA * 2;
  const t = (passo - inicio) / duracao;
  const avanco = t * percurso - COMPRIMENTO_COMETA;
  const opacidade = Math.min(t / 0.08, 1) * Math.min((1 - t) / 0.15, 1) * 0.75;
  const posicao = trilha * PASSO_GRADE + PASSO_GRADE / 2;
  const sentido = direcao === 'DIREITA' || direcao === 'DESCE' ? 1 : -1;
  const comeco = sentido === 1 ? avanco : extensao - avanco - COMPRIMENTO_COMETA;
  const gradiente = `linear-gradient(${horizontal ? (sentido === 1 ? '90deg' : '270deg') : sentido === 1 ? '180deg' : '0deg'}, transparent, ${cores.destaque})`;
  const cabeca = sentido === 1 ? { [horizontal ? 'right' : 'bottom']: -2 } : { [horizontal ? 'left' : 'top']: -2 };

  return (
    <span
      style={{
        position: 'absolute',
        ...(horizontal ? { left: comeco, top: posicao, width: COMPRIMENTO_COMETA, height: 1.5 } : { left: posicao, top: comeco, width: 1.5, height: COMPRIMENTO_COMETA }),
        background: gradiente,
        opacity: Math.max(opacidade, 0),
      }}
    >
      <span
        style={{
          position: 'absolute',
          ...(horizontal ? { top: -1.5 } : { left: -1.5 }),
          ...cabeca,
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: cores.destaque,
          boxShadow: `0 0 8px 2px ${cores.destaque}, 0 0 18px 4px rgba(91, 156, 255, 0.35)`,
        }}
      />
    </span>
  );
}

const marcos = [...ordemCenas.map((nome) => cenas[nome].inicio), DURACAO_TOTAL];

type Ajuste = { x: number; y: number; brilho: number; linha: number; cometas: number };

const esquerda: Ajuste = { x: 30, y: 50, brilho: 0.4, linha: 0.18, cometas: 0.8 };
const direita: Ajuste = { x: 70, y: 50, brilho: 0.42, linha: 0.22, cometas: 0.8 };

const ajustesPorCena: Record<NomeCena, Ajuste> = {
  abertura: { x: 50, y: 46, brilho: 0.45, linha: 0.85, cometas: 0.5 },
  gancho: { x: 50, y: 44, brilho: 0.3, linha: 0.28, cometas: 0.35 },
  acesso: direita,
  conexao: esquerda,
  dashboard: { x: 50, y: 62, brilho: 0.45, linha: 0.12, cometas: 0.6 },
  resumo: esquerda,
  exportacao: direita,
  comparacao: esquerda,
  consultas: direita,
  historico: esquerda,
  planos: direita,
  visoes: esquerda,
  indices: direita,
  tabelas: esquerda,
  funcoes: direita,
  papeis: esquerda,
  sessoes: direita,
  permissoes: esquerda,
  alteracoes: direita,
  backupResumo: esquerda,
  backupHistorico: direita,
  agendamentos: esquerda,
  contas: direita,
  auditoria: esquerda,
  configuracoes: direita,
  telas: esquerda,
  confianca: { x: 50, y: 46, brilho: 0.45, linha: 0.18, cometas: 1 },
  encerramento: { x: 50, y: 44, brilho: 0.55, linha: 0.85, cometas: 0.7 },
};

function porMarcos(passo: number, campo: keyof Ajuste): number {
  const valores = ordemCenas.map((nome) => ajustesPorCena[nome][campo]);
  return interpolate(passo, marcos, [...valores, valores[valores.length - 1] ?? 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: curvaEntradaSaida,
  });
}

export function Fundo() {
  const passo = usePasso();
  const brilhoX = porMarcos(passo, 'x');
  const brilhoY = porMarcos(passo, 'y');
  const brilhoForca = porMarcos(passo, 'brilho');
  const presencaLinha = porMarcos(passo, 'linha');
  const presencaCometas = porMarcos(passo, 'cometas') * progresso(passo, 20, 40);
  const traco = progresso(passo, abertura.linhaFundo, 60);
  const deslocamento = -passo * VELOCIDADE_ONDA;

  return (
    <AbsoluteFill style={{ background: cores.fundo, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          backgroundImage: 'radial-gradient(rgba(250, 250, 250, 0.075) 1.3px, transparent 1.6px)',
          backgroundSize: `${PASSO_GRADE}px ${PASSO_GRADE}px`,
          backgroundPosition: `${PASSO_GRADE / 2}px ${PASSO_GRADE / 2}px`,
          maskImage: 'radial-gradient(ellipse 72% 68% at 50% 50%, black 15%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(ellipse 72% 68% at 50% 50%, black 15%, transparent 78%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: LARGURA,
          height: LIMITE_COMETAS,
          overflow: 'hidden',
          opacity: presencaCometas,
          maskImage: 'radial-gradient(ellipse 46% 52% at 50% 50%, transparent 60%, black 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 46% 52% at 50% 50%, transparent 60%, black 100%)',
        }}
      >
        {Array.from({ length: VAGAS_COMETAS }, (_, vaga) => {
          const cometa = cometaDaVaga(vaga, passo);
          return cometa ? <TrilhaCometa key={vaga} cometa={cometa} passo={passo} /> : null;
        })}
      </div>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 760px at ${brilhoX}% ${brilhoY}%, rgba(91, 156, 255, ${0.15 * brilhoForca}), transparent 70%)`,
        }}
      />
      <svg width={LARGURA} height={ALTURA} viewBox={`0 0 ${LARGURA} ${ALTURA}`} style={{ position: 'absolute', inset: 0, opacity: presencaLinha }}>
        <defs>
          <linearGradient id="areaLatencia" x1="0" y1="760" x2="0" y2="1080" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={cores.grafico} stopOpacity={0.14} />
            <stop offset="1" stopColor={cores.grafico} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="esmaecerLatencia" x1="0" y1="0" x2={LARGURA} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffffff" stopOpacity={0} />
            <stop offset="0.16" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="0.84" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </linearGradient>
          <mask id="mascaraLatencia">
            <rect x={0} y={0} width={LARGURA * traco} height={ALTURA} fill="url(#esmaecerLatencia)" />
          </mask>
        </defs>
        <g mask="url(#mascaraLatencia)">
          <g transform={`translate(${deslocamento} 0)`}>
            <path d={AREA} fill="url(#areaLatencia)" />
            <path d={LINHA} fill="none" stroke={cores.grafico} strokeOpacity={0.7} strokeWidth={2.5} strokeLinejoin="round" />
          </g>
        </g>
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 80% at 50% 50%, transparent 55%, rgba(0, 0, 0, 0.6) 100%)' }} />
    </AbsoluteFill>
  );
}
