import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './MarcaQuorum.module.css';

interface MarcaQuorumProps {
  tamanho?: number;
  animada?: boolean;
  className?: string;
}

interface Ponto {
  x: number;
  y: number;
}

const RAIO_PONTO = 2.1;
const RAIO_DESTAQUE = 2.8;

const PONTOS: readonly Ponto[] = [
  { x: 12, y: 4.6 },
  { x: 18.41, y: 8.3 },
  { x: 12, y: 19.4 },
  { x: 5.59, y: 15.7 },
  { x: 5.59, y: 8.3 },
];

const DESTAQUE: Ponto = { x: 18.41, y: 15.7 };

export function MarcaQuorum({ tamanho = 32, animada = false, className }: MarcaQuorumProps) {
  return (
    <svg
      className={juntarClasses(estilos.marca, animada && estilos.animada, className)}
      width={tamanho}
      height={tamanho}
      viewBox="2.25 2.25 19.5 19.5"
      aria-hidden="true"
      focusable="false"
    >
      {PONTOS.map((ponto) => (
        <circle key={`${ponto.x}-${ponto.y}`} className={estilos.ponto} cx={ponto.x} cy={ponto.y} r={RAIO_PONTO} />
      ))}
      <circle className={estilos.destaque} cx={DESTAQUE.x} cy={DESTAQUE.y} r={RAIO_DESTAQUE} />
    </svg>
  );
}
