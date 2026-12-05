import type { ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { Easing } from 'remotion';
import { chegada, estiloTransicaoCena, misturar, progresso, usePasso } from '../animacao';
import { SOBREPOSICAO } from '../linhaDoTempo';
import { cores, fontes } from '../tema';
import { InicioCartaoContexto } from './Cartao';
import { Sobretitulo } from './Sobretitulo';
import { TextoRevelado } from './TextoRevelado';

interface CenaDivididaProps {
  duracao: number;
  ladoTexto: 'esquerda' | 'direita';
  sobretitulo: string;
  titulo: string;
  tituloDestaque: string;
  subtitulo: string;
  inicioTitulo: number;
  inicioCartao: number;
  larguraTexto?: number;
  children: ReactNode;
  sobreposicao?: ReactNode;
}

export function CenaDividida({
  duracao,
  ladoTexto,
  sobretitulo,
  titulo,
  tituloDestaque,
  subtitulo,
  inicioTitulo,
  inicioCartao,
  larguraTexto = 560,
  children,
  sobreposicao,
}: CenaDivididaProps) {
  const passo = usePasso();
  const entradaCartao = chegada(passo, inicioCartao, 34);
  const sinal = ladoTexto === 'esquerda' ? -1 : 1;
  const rotacao = misturar(14, 0, entradaCartao);
  const nitidez = progresso(passo, inicioCartao, 18);
  const saidaCartao = progresso(passo, duracao - SOBREPOSICAO - 6, SOBREPOSICAO + 6, Easing.in(Easing.cubic));
  const saidaTexto = progresso(passo, duracao - SOBREPOSICAO - 2, SOBREPOSICAO + 2, Easing.in(Easing.cubic));

  const texto = (
    <div style={{ width: larguraTexto, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 30, transform: saidaTexto > 0 ? `translateY(${-24 * saidaTexto}px)` : undefined }}>
      <Sobretitulo texto={sobretitulo} inicio={inicioTitulo} />
      <div style={{ fontFamily: fontes.titulo, fontSize: 76, fontWeight: 620, letterSpacing: '-0.035em', lineHeight: 1.06, color: cores.texto, whiteSpace: 'nowrap' }}>
        <TextoRevelado inicio={inicioTitulo + 4} trechos={[{ texto: titulo }]} />
        <TextoRevelado inicio={inicioTitulo + 4 + titulo.split(' ').length * 2.5} trechos={[{ texto: tituloDestaque, cor: cores.destaque }]} />
      </div>
      <TextoRevelado
        inicio={inicioTitulo + 16}
        intervalo={0.8}
        suave
        trechos={[{ texto: subtitulo }]}
        estilo={{ fontFamily: fontes.interface, fontSize: 29, lineHeight: 1.45, color: cores.textoSecundario, textWrap: 'pretty' }}
      />
    </div>
  );

  const cartao = (
    <div style={{ flex: 1, minWidth: 0, perspective: 2200, position: 'relative' }}>
      <div
        style={{
          opacity: Math.min(entradaCartao * 1.6, 1) * (1 - saidaCartao * 0.6),
          transform:
            entradaCartao >= 1 && saidaCartao <= 0
              ? undefined
              : `translateX(${sinal * -60 * saidaCartao}px) translateY(${misturar(70, 0, entradaCartao)}px) rotateY(${sinal * (rotacao - 8 * saidaCartao)}deg) rotateX(${rotacao * 0.3}deg) scale(${misturar(0.96, 1, entradaCartao) - 0.03 * saidaCartao})`,
          transformOrigin: ladoTexto === 'esquerda' ? 'left center' : 'right center',
          filter: nitidez < 1 ? `blur(${(1 - nitidez) * 8}px)` : undefined,
        }}
      >
        <InicioCartaoContexto.Provider value={inicioCartao}>{children}</InicioCartaoContexto.Provider>
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        ...estiloTransicaoCena(passo, duracao),
        padding: '0 130px',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 90,
      }}
    >
      {ladoTexto === 'esquerda' ? texto : cartao}
      {ladoTexto === 'esquerda' ? cartao : texto}
      {sobreposicao}
    </AbsoluteFill>
  );
}
