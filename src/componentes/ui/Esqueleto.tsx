import { useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './Esqueleto.module.css';

export interface EsqueletoProps {
  largura?: number | string;
  altura?: number | string;
  raio?: string;
  imediato?: boolean;
  className?: string;
}

function alinharVarredura(elemento: HTMLElement | null) {
  if (!elemento || typeof elemento.getAnimations !== 'function') return;
  for (const animacao of elemento.getAnimations()) {
    if (animacao instanceof CSSAnimation && animacao.animationName.includes('varrerEsqueleto')) {
      animacao.startTime = 0;
    }
  }
}

export function Esqueleto({ largura = '100%', altura = 14, raio, imediato = false, className }: EsqueletoProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const estilo: CSSProperties = { width: largura, height: altura, borderRadius: raio };

  useLayoutEffect(() => alinharVarredura(ref.current), []);

  return (
    <span
      ref={ref}
      className={juntarClasses(estilos.esqueleto, imediato && estilos.semAtraso, className)}
      style={estilo}
      aria-hidden="true"
    />
  );
}

export interface EsqueletoListaProps {
  linhas?: number;
  rotulo?: string;
  imediato?: boolean;
}

export function EsqueletoLista({ linhas = 4, rotulo = 'Carregando…', imediato = false }: EsqueletoListaProps) {
  return (
    <div className={juntarClasses(estilos.lista, imediato && estilos.imediato)} role="status" aria-label={rotulo}>
      {Array.from({ length: linhas }, (_, indice) => (
        <div key={indice} className={estilos.linha} style={{ opacity: 1 - indice * (0.6 / linhas) }}>
          <Esqueleto largura={20} altura={20} raio="var(--raio-sm)" />
          <div className={estilos.textosLinha}>
            <Esqueleto largura={`${72 - ((indice * 17) % 30)}%`} altura={14} />
            <Esqueleto largura={`${38 - ((indice * 11) % 16)}%`} altura={11} />
          </div>
          <Esqueleto largura={56} altura={22} raio="var(--raio-sm)" />
        </div>
      ))}
    </div>
  );
}

export function EsqueletoCartao({ rotulo = 'Carregando…' }: { rotulo?: string }) {
  return (
    <div className={estilos.cartao} role="status" aria-label={rotulo}>
      <Esqueleto largura="40%" altura={13} />
      <Esqueleto largura="55%" altura={30} raio="var(--raio-sm)" />
      <Esqueleto largura="30%" altura={11} />
    </div>
  );
}

const MARCAS_DO_EIXO_Y = 4;
const MARCAS_DO_EIXO_X = 7;

const ALTURAS_DAS_BARRAS = [34, 42, 38, 52, 66, 58, 74, 88, 80, 62, 70, 54, 46, 60, 72, 92, 84, 66, 50, 44, 40, 48, 36, 30];

export interface EsqueletoGraficoProps {
  altura: number;
  forma?: 'area' | 'barras';
  larguraDoEixo?: number;
  alturaDoEixo?: number;
  className?: string;
}

export function EsqueletoGrafico({
  altura,
  forma = 'area',
  larguraDoEixo = 52,
  alturaDoEixo = 30,
  className,
}: EsqueletoGraficoProps) {
  const estilo = {
    height: altura,
    '--largura-eixo-y': `${larguraDoEixo}px`,
    '--altura-eixo-x': `${alturaDoEixo}px`,
  } as CSSProperties;

  return (
    <div className={juntarClasses(estilos.grafico, className)} style={estilo} aria-hidden="true">
      <div className={estilos.eixoY}>
        {Array.from({ length: MARCAS_DO_EIXO_Y }, (_, indice) => (
          <Esqueleto key={indice} largura={indice === MARCAS_DO_EIXO_Y - 1 ? 10 : 30} altura={10} />
        ))}
      </div>
      <div className={estilos.tracado}>
        {Array.from({ length: MARCAS_DO_EIXO_Y - 1 }, (_, indice) => (
          <span key={indice} className={estilos.guia} />
        ))}
        {forma === 'barras' ? (
          <div className={estilos.barras}>
            {ALTURAS_DAS_BARRAS.map((alturaDaBarra, indice) => (
              <Esqueleto key={indice} altura={`${alturaDaBarra}%`} raio="3px 3px 0 0" />
            ))}
          </div>
        ) : (
          <Esqueleto className={estilos.silhueta} altura="78%" raio="0" />
        )}
      </div>
      {alturaDoEixo > 0 ? (
        <div className={estilos.eixoX}>
          {Array.from({ length: MARCAS_DO_EIXO_X }, (_, indice) => (
            <Esqueleto key={indice} largura={indice % 2 === 0 ? 38 : 30} altura={10} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
