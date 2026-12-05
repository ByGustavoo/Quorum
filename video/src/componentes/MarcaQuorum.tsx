import { misturar } from '../animacao';
import { cores } from '../tema';

const CENTRO = { x: 12, y: 12 };
const RAIO_PONTO = 2.1;
const RAIO_DESTAQUE = 2.8;

const PONTOS = [
  { x: 12, y: 4.6 },
  { x: 18.41, y: 8.3 },
  { x: 12, y: 19.4 },
  { x: 5.59, y: 15.7 },
  { x: 5.59, y: 8.3 },
] as const;

const DESTAQUE = { x: 18.41, y: 15.7 };

interface MarcaQuorumProps {
  tamanho: number;
  pontos?: readonly number[];
  destaque?: number;
  brilho?: number;
}

export function MarcaQuorum({ tamanho, pontos = [1, 1, 1, 1, 1], destaque = 1, brilho = 0 }: MarcaQuorumProps) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="2.25 2.25 19.5 19.5" style={{ display: 'block', overflow: 'visible' }}>
      {PONTOS.map((ponto, indice) => {
        const t = pontos[indice] ?? 1;
        const x = misturar(CENTRO.x + (ponto.x - CENTRO.x) * 1.9, ponto.x, t);
        const y = misturar(CENTRO.y + (ponto.y - CENTRO.y) * 1.9, ponto.y, t);
        return <circle key={indice} cx={x} cy={y} r={RAIO_PONTO * Math.max(t, 0)} fill={cores.texto} opacity={Math.min(t * 1.4, 1)} />;
      })}
      {brilho > 0 ? <circle cx={DESTAQUE.x} cy={DESTAQUE.y} r={RAIO_DESTAQUE * (1 + brilho * 1.6)} fill="none" stroke={cores.destaque} strokeWidth={0.5} opacity={0.8 * (1 - brilho)} /> : null}
      <circle cx={DESTAQUE.x} cy={DESTAQUE.y} r={RAIO_DESTAQUE * Math.max(destaque, 0)} fill={cores.destaque} opacity={Math.min(destaque * 1.5, 1)} />
    </svg>
  );
}
