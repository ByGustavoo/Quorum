import { sinalDe } from '@/utilitarios/formatacao';
import estilos from './ValorComSinal.module.css';

interface ValorComSinalProps {
  valor: number;
  formatar: (absoluto: number) => string;
}

export function ValorComSinal({ valor, formatar }: ValorComSinalProps) {
  const sinal = sinalDe(valor);
  return (
    <>
      {sinal ? <span className={estilos.sinal}>{sinal}</span> : null}
      {formatar(Math.abs(valor))}
    </>
  );
}
