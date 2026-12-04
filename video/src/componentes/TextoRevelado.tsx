import { Fragment } from 'react';
import type { CSSProperties } from 'react';
import { curvaChegada, misturar, progresso, usePasso } from '../animacao';

interface Trecho {
  texto: string;
  cor?: string;
}

interface TextoReveladoProps {
  trechos: Trecho[];
  inicio: number;
  intervalo?: number;
  duracao?: number;
  suave?: boolean;
  estilo?: CSSProperties;
}

export function TextoRevelado({ trechos, inicio, intervalo = 2.5, duracao = 18, suave = false, estilo }: TextoReveladoProps) {
  const passo = usePasso();
  const palavras: Trecho[] = trechos.flatMap((trecho) =>
    trecho.texto
      .split(' ')
      .filter(Boolean)
      .map((texto) => ({ texto, cor: trecho.cor })),
  );

  return (
    <div style={estilo}>
      {palavras.map((palavra, indice) => {
        const t = progresso(passo, inicio + indice * intervalo, duracao, curvaChegada);
        const visivel = Math.min(t * 1.6, 1);
        if (suave) {
          return (
            <Fragment key={indice}>
              <span
                style={{
                  display: 'inline-block',
                  color: palavra.cor,
                  opacity: visivel,
                  transform: t < 1 ? `translateY(${misturar(0.42, 0, t)}em)` : undefined,
                  filter: t < 1 ? `blur(${misturar(5, 0, visivel)}px)` : undefined,
                }}
              >
                {palavra.texto}
              </span>
              {indice < palavras.length - 1 ? ' ' : null}
            </Fragment>
          );
        }
        return (
          <Fragment key={indice}>
            <span
              style={{
                display: 'inline-block',
                overflow: 'hidden',
                verticalAlign: 'top',
                paddingBottom: '0.14em',
                marginBottom: '-0.14em',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  transform: t < 1 ? `translateY(${misturar(105, 0, t)}%)` : undefined,
                  opacity: visivel,
                  filter: t < 1 ? `blur(${misturar(4, 0, visivel)}px)` : undefined,
                  color: palavra.cor,
                }}
              >
                {palavra.texto}
              </span>
            </span>
            {indice < palavras.length - 1 ? ' ' : null}
          </Fragment>
        );
      })}
    </div>
  );
}
