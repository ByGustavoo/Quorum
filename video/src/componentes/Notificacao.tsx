import type { CSSProperties } from 'react';
import { X } from 'lucide-react';
import { Easing } from 'remotion';
import { chegada, misturar, mola, progresso, usePasso } from '../animacao';
import { cores, fontes } from '../tema';

const DURACAO_SAIDA = 10;
const LARGURA = 500;

interface NotificacaoProps {
  titulo: string;
  descricao?: string;
  acao?: string;
  inicio: number;
  saida: number;
  posicao?: CSSProperties;
}

export function Notificacao({ titulo, descricao, acao, inicio, saida, posicao }: NotificacaoProps) {
  const passo = usePasso();
  if (passo < inicio - 1 || passo > saida + DURACAO_SAIDA + 1) return null;

  const entrada = chegada(passo, inicio, 24);
  const surgimento = progresso(passo, inicio, 6);
  const partida = progresso(passo, saida, DURACAO_SAIDA, Easing.in(Easing.cubic));
  const selo = mola(passo, inicio + 3, 260, 13);
  const onda = progresso(passo, inicio + 4, 18);
  const traco = progresso(passo, inicio + 6, 8);
  const texto1 = progresso(passo, inicio + 4, 10);
  const texto2 = progresso(passo, inicio + 7, 10);

  return (
    <div
      style={{
        position: 'absolute',
        right: 140,
        bottom: 56,
        width: LARGURA,
        ...posicao,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 16,
        padding: '18px 16px 18px 18px',
        boxSizing: 'border-box',
        borderRadius: 14,
        background: cores.notificacao,
        border: `1.5px solid ${cores.notificacaoBorda}`,
        boxShadow: `0 ${misturar(10, 30, entrada)}px ${misturar(20, 60, entrada)}px -20px rgba(0, 0, 0, 0.95), 0 2px 10px rgba(0, 0, 0, 0.5)`,
        fontFamily: fontes.interface,
        opacity: surgimento * (1 - partida),
        transform: `translate(${36 * partida}px, ${misturar(48, 0, entrada)}px) scale(${misturar(0.94, 1, entrada)})`,
        transformOrigin: '100% 100%',
        zIndex: 30,
      }}
    >
      <span style={{ position: 'relative', display: 'flex', width: 30, height: 30, flexShrink: 0 }}>
        <span
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: `2px solid ${cores.sucesso}`,
            opacity: passo >= inicio + 4 ? 0.7 * (1 - onda) : 0,
            transform: `scale(${misturar(1, 1.9, onda)})`,
          }}
        />
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: cores.sucessoSuave,
            transform: `scale(${selo})`,
          }}
        >
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none">
            <path d="M20 6 9 17l-5-5" pathLength={1} stroke={cores.sucesso} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - traco} />
          </svg>
        </span>
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 3, minWidth: 0 }}>
        <span style={{ fontSize: 20, fontWeight: 600, color: cores.texto, lineHeight: 1.25, opacity: texto1, transform: `translateX(${misturar(10, 0, texto1)}px)` }}>{titulo}</span>
        {descricao ? (
          <span style={{ fontSize: 17, color: cores.textoSecundario, lineHeight: 1.35, opacity: texto2, transform: `translateX(${misturar(10, 0, texto2)}px)` }}>{descricao}</span>
        ) : null}
      </span>
      {acao ? (
        <span style={{ alignSelf: 'center', fontSize: 18, fontWeight: 600, color: cores.destaque, padding: '6px 10px', borderRadius: 8, background: cores.destaqueSuave, opacity: texto2 }}>{acao}</span>
      ) : null}
      <span style={{ display: 'flex', padding: 4, color: cores.textoSecundario }}>
        <X size={18} strokeWidth={2.2} />
      </span>
    </div>
  );
}
