import type { ReactNode } from 'react';
import { misturar, mola, usePasso } from '../animacao';

interface EstadoDoBotaoProps {
  clique: number;
  sucesso: number;
  tamanho?: number;
  children: ReactNode;
}

export function EstadoDoBotao({ clique, sucesso, tamanho = 22, children }: EstadoDoBotaoProps) {
  const passo = usePasso();
  if (passo < clique + 2) return <>{children}</>;
  if (passo < sucesso) {
    const giro = ((passo - clique) * 24) % 360;
    return (
      <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" style={{ transform: `rotate(${giro}deg)` }}>
        <circle cx={12} cy={12} r={9} fill="none" stroke="rgba(255, 255, 255, 0.3)" strokeWidth={3} />
        <path d="M12 3 a9 9 0 0 1 9 9" fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      </svg>
    );
  }
  const entrada = mola(passo, sucesso, 260, 13);
  const traco = Math.min((passo - sucesso) / 8, 1);
  return (
    <svg width={tamanho + 2} height={tamanho + 2} viewBox="0 0 24 24" fill="none" style={{ transform: `scale(${misturar(0.4, 1, entrada)})`, opacity: Math.min(entrada * 2, 1) }}>
      <path d="M20 6 9 17l-5-5" pathLength={1} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - traco} />
    </svg>
  );
}
