import { createContext, useContext } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { misturar, progresso, usePasso } from '../animacao';
import { cores } from '../tema';

export const InicioCartaoContexto = createContext<number | null>(null);

const ATRASO_BRILHO = 8;
const DURACAO_BRILHO = 30;

interface CartaoProps {
  children: ReactNode;
  estilo?: CSSProperties;
}

export function Cartao({ children, estilo }: CartaoProps) {
  const passo = usePasso();
  const inicio = useContext(InicioCartaoContexto);
  const brilho = inicio === null ? 1 : progresso(passo, inicio + ATRASO_BRILHO, DURACAO_BRILHO);

  return (
    <div
      style={{
        position: 'relative',
        background: cores.superficie,
        border: `1.5px solid ${cores.borda}`,
        borderRadius: 24,
        padding: 44,
        boxShadow: '0 40px 80px -30px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.02) inset',
        ...estilo,
      }}
    >
      {children}
      {brilho > 0 && brilho < 1 ? (
        <span style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', overflow: 'hidden', pointerEvents: 'none' }}>
          <span
            style={{
              position: 'absolute',
              top: '-40%',
              bottom: '-40%',
              left: `${misturar(-35, 135, brilho)}%`,
              width: '22%',
              transform: 'rotate(16deg)',
              background: 'linear-gradient(90deg, transparent, rgba(138, 184, 255, 0.07), rgba(255, 255, 255, 0.05), transparent)',
            }}
          />
        </span>
      ) : null}
    </div>
  );
}
