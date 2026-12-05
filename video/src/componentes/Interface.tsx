import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight, Hourglass, Minus, TriangleAlert, Zap } from 'lucide-react';
import { cores, fontes } from '../tema';

const formatoInteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

export function formatarNumero(valor: number, casas = 0): string {
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(valor);
}

export function formatarInteiro(valor: number): string {
  return formatoInteiro.format(Math.round(valor));
}

export const MENOS = '−';

export type Tom = 'neutro' | 'destaque' | 'sucesso' | 'aviso' | 'erro' | 'info';

const coresDoTom: Record<Tom, { texto: string; fundo: string }> = {
  neutro: { texto: cores.textoSecundario, fundo: cores.neutroSuave },
  destaque: { texto: cores.destaque, fundo: cores.destaqueSuave },
  sucesso: { texto: cores.sucesso, fundo: cores.sucessoSuave },
  aviso: { texto: cores.aviso, fundo: cores.avisoSuave },
  erro: { texto: cores.erro, fundo: cores.erroSuave },
  info: { texto: cores.info, fundo: cores.infoSuave },
};

export function corDoTom(tom: Tom): { texto: string; fundo: string } {
  return coresDoTom[tom];
}

interface SeloProps {
  tom?: Tom;
  icone?: LucideIcon;
  ponto?: boolean;
  tamanho?: number;
  children: ReactNode;
  estilo?: CSSProperties;
}

export function Selo({ tom = 'neutro', icone: Icone, ponto = false, tamanho = 16, children, estilo }: SeloProps) {
  const { texto, fundo } = coresDoTom[tom];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        height: tamanho * 1.75,
        padding: `0 ${tamanho * 0.6}px`,
        borderRadius: 7,
        background: fundo,
        color: texto,
        fontFamily: fontes.interface,
        fontSize: tamanho,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        ...estilo,
      }}
    >
      {Icone ? <Icone size={tamanho * 0.95} strokeWidth={2.2} /> : null}
      {ponto ? <span style={{ width: 7, height: 7, borderRadius: '50%', background: texto }} /> : null}
      {children}
    </span>
  );
}

export type Desempenho = 'RAPIDA' | 'MODERADA' | 'LENTA';

const desempenhos: Record<Desempenho, { tom: Tom; icone: LucideIcon; rotulo: string }> = {
  RAPIDA: { tom: 'sucesso', icone: Zap, rotulo: 'Rápida' },
  MODERADA: { tom: 'aviso', icone: Hourglass, rotulo: 'Moderada' },
  LENTA: { tom: 'erro', icone: TriangleAlert, rotulo: 'Lenta' },
};

export function SeloDesempenho({ desempenho, tamanho = 16 }: { desempenho: Desempenho; tamanho?: number }) {
  const { tom, icone, rotulo } = desempenhos[desempenho];
  return (
    <Selo tom={tom} icone={icone} tamanho={tamanho}>
      {rotulo}
    </Selo>
  );
}

interface BotaoProps {
  children?: ReactNode;
  variante?: 'primario' | 'secundario' | 'fantasma';
  icone?: LucideIcon;
  iconeDireita?: LucideIcon;
  escala?: number;
  tamanho?: number;
  estilo?: CSSProperties;
}

export function Botao({ children, variante = 'secundario', icone: Icone, iconeDireita: IconeDireita, escala = 1, tamanho = 19, estilo }: BotaoProps) {
  const primario = variante === 'primario';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 9,
        height: tamanho * 2.3,
        padding: `0 ${tamanho * 0.95}px`,
        borderRadius: 10,
        fontFamily: fontes.interface,
        fontSize: tamanho,
        fontWeight: 550,
        whiteSpace: 'nowrap',
        background: primario ? cores.acao : variante === 'secundario' ? cores.superficie : 'transparent',
        color: primario ? '#ffffff' : cores.texto,
        border: primario ? '1.5px solid transparent' : variante === 'secundario' ? `1.5px solid ${cores.bordaForte}` : '1.5px solid transparent',
        boxShadow: primario ? '0 8px 22px -10px rgba(47, 107, 240, 0.7)' : undefined,
        transform: `scale(${escala})`,
        flexShrink: 0,
        boxSizing: 'border-box',
        ...estilo,
      }}
    >
      {Icone ? <Icone size={tamanho * 1.05} strokeWidth={2.1} /> : null}
      {children}
      {IconeDireita ? <IconeDireita size={tamanho * 1.05} strokeWidth={2.1} /> : null}
    </span>
  );
}

export function IconeIndicador({ icone: Icone, tom = 'destaque', tamanho = 22 }: { icone: LucideIcon; tom?: Tom; tamanho?: number }) {
  const { texto, fundo } = coresDoTom[tom];
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: tamanho * 1.75,
        height: tamanho * 1.75,
        borderRadius: 9,
        background: fundo,
        color: texto,
        border: `1px solid ${texto}33`,
        flexShrink: 0,
      }}
    >
      <Icone size={tamanho} strokeWidth={2} />
    </span>
  );
}

export function Variacao({ percentual, favoravel, tamanho = 17, legenda }: { percentual: number; favoravel: boolean; tamanho?: number; legenda?: string }) {
  const cor = percentual === 0 ? cores.textoSecundario : favoravel ? cores.sucesso : cores.erro;
  const Icone = percentual > 0 ? ArrowUpRight : percentual < 0 ? ArrowDownRight : Minus;
  const sinal = percentual > 0 ? '+' : percentual < 0 ? MENOS : '';
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4, maxWidth: '100%' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: cor, fontFamily: fontes.numero, fontSize: tamanho, fontWeight: 600, whiteSpace: 'nowrap' }}>
        <Icone size={tamanho} strokeWidth={2.4} />
        {sinal ? <span style={{ marginRight: tamanho * 0.2 }}>{sinal}</span> : null}
        {formatarNumero(Math.abs(percentual), 1)}%
      </span>
      {legenda ? <span style={{ fontFamily: fontes.interface, fontSize: tamanho, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>{legenda}</span> : null}
    </span>
  );
}

export function Numero({ children, tamanho, cor = cores.texto, unidade, estilo }: { children: ReactNode; tamanho: number; cor?: string; unidade?: string; estilo?: CSSProperties }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: tamanho * 0.1, whiteSpace: 'nowrap', ...estilo }}>
      <span style={{ fontFamily: fontes.numero, fontSize: tamanho, fontWeight: 600, letterSpacing: '-0.03em', color: cor, fontVariantNumeric: 'tabular-nums' }}>{children}</span>
      {unidade ? <span style={{ fontFamily: fontes.numero, fontSize: tamanho * 0.42, color: cores.textoSecundario }}>{unidade}</span> : null}
    </span>
  );
}

export function ComUnidade({ valor, unidade }: { valor: string; unidade: string }) {
  return (
    <>
      {valor}
      <span style={{ marginLeft: '0.25em' }}>{unidade}</span>
    </>
  );
}

export function Duracao({ texto }: { texto: string }) {
  const partes = texto.split(' ');
  const pares = Array.from({ length: Math.ceil(partes.length / 2) }, (_, indice) => [partes[indice * 2] ?? '', partes[indice * 2 + 1] ?? ''] as const);
  return (
    <>
      {pares.map(([valor, unidade], indice) => (
        <span key={indice} style={{ marginLeft: indice === 0 ? 0 : '0.45em' }}>
          <ComUnidade valor={valor} unidade={unidade} />
        </span>
      ))}
    </>
  );
}

const PALAVRAS_CHAVE = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER', 'BY', 'DESC', 'ASC', 'JOIN', 'LEFT', 'ON', 'GROUP', 'LIMIT', 'AS', 'UPDATE', 'SET', 'DELETE',
  'INSERT', 'INTO', 'VALUES', 'ILIKE', 'CREATE', 'INDEX', 'CONCURRENTLY', 'GRANT', 'REVOKE', 'TO', 'TABLE', 'ROLE', 'LOGIN', 'DROP', 'OWNED',
  'interval', 'count', 'sum', 'lower', 'now',
]);

const FUNCOES = new Set(['count', 'sum', 'lower', 'now', 'interval']);

export function Sql({ texto, tamanho = 18, cor = cores.texto, estilo, cortarEm }: { texto: string; tamanho?: number; cor?: string; estilo?: CSSProperties; cortarEm?: number }) {
  const visivel = cortarEm === undefined ? texto : texto.slice(0, cortarEm);
  const pedacos = visivel.split(/(\s+|[(),;=])/);
  return (
    <span style={{ fontFamily: fontes.numero, fontSize: tamanho, lineHeight: 1.55, color: cor, whiteSpace: 'pre-wrap', ...estilo }}>
      {pedacos.map((pedaco, indice) => {
        const chave = PALAVRAS_CHAVE.has(pedaco) && !FUNCOES.has(pedaco);
        return (
          <span key={indice} style={chave ? { color: cores.destaque } : undefined}>
            {pedaco}
          </span>
        );
      })}
    </span>
  );
}

export function BarraProgresso({ valor, cor = cores.grafico, altura = 8, fundo = cores.neutroSuave }: { valor: number; cor?: string; altura?: number; fundo?: string }) {
  return (
    <div style={{ height: altura, borderRadius: altura / 2, background: fundo, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ width: `${Math.min(Math.max(valor, 0), 1) * 100}%`, height: '100%', borderRadius: altura / 2, background: cor }} />
    </div>
  );
}

export function Segmentado({ opcoes, ativo, tamanho = 17, estilo }: { opcoes: readonly string[]; ativo: number; tamanho?: number; estilo?: CSSProperties }) {
  return (
    <span style={{ display: 'inline-flex', padding: 4, gap: 2, borderRadius: 11, background: cores.superficieSuave, border: `1px solid ${cores.borda}`, ...estilo }}>
      {opcoes.map((opcao, indice) => (
        <span
          key={opcao}
          style={{
            padding: `${tamanho * 0.4}px ${tamanho * 0.75}px`,
            borderRadius: 8,
            fontFamily: fontes.interface,
            fontSize: tamanho,
            fontWeight: indice === ativo ? 600 : 500,
            color: indice === ativo ? cores.texto : cores.textoSecundario,
            background: indice === ativo ? cores.segmentoAtivo : 'transparent',
            whiteSpace: 'nowrap',
          }}
        >
          {opcao}
        </span>
      ))}
    </span>
  );
}

export function CabecalhoCartao({
  titulo,
  descricao,
  contador,
  acao,
  tamanho = 24,
  descricaoLarga = false,
}: {
  titulo: string;
  descricao?: string;
  contador?: number;
  acao?: ReactNode;
  tamanho?: number;
  descricaoLarga?: boolean;
}) {
  const linhaDoTitulo = (
    <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: tamanho, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>
      {titulo}
      {contador !== undefined ? (
        <span style={{ fontFamily: fontes.numero, fontSize: tamanho * 0.7, fontWeight: 600, color: cores.aviso, background: cores.avisoSuave, padding: '2px 9px', borderRadius: 7 }}>{contador}</span>
      ) : null}
    </span>
  );
  const textoDaDescricao = descricao ? <span style={{ fontSize: tamanho * 0.72, color: cores.textoSecundario }}>{descricao}</span> : null;

  if (descricaoLarga) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          {linhaDoTitulo}
          {acao}
        </div>
        {textoDaDescricao}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, fontFamily: fontes.interface }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {linhaDoTitulo}
        {textoDaDescricao}
      </div>
      {acao}
    </div>
  );
}

export function Divisoria({ estilo }: { estilo?: CSSProperties }) {
  return <div style={{ height: 1.5, background: cores.borda, flexShrink: 0, ...estilo }} />;
}

export function Nome({ esquema, nome, tamanho = 19 }: { esquema?: string; nome: string; tamanho?: number }) {
  return (
    <span style={{ fontFamily: fontes.numero, fontSize: tamanho, whiteSpace: 'nowrap' }}>
      {esquema ? <span style={{ color: cores.textoTerciario }}>{esquema}.</span> : null}
      <span style={{ color: cores.texto, fontWeight: 600 }}>{nome}</span>
    </span>
  );
}

export function Interruptor({ ligado, tamanho = 1 }: { ligado: number; tamanho?: number }) {
  const largura = 44 * tamanho;
  const altura = 26 * tamanho;
  const bolinha = 20 * tamanho;
  return (
    <span
      style={{
        position: 'relative',
        display: 'inline-block',
        width: largura,
        height: altura,
        borderRadius: altura,
        background: ligado > 0.5 ? cores.acao : cores.bordaForte,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: (altura - bolinha) / 2,
          left: (altura - bolinha) / 2 + ligado * (largura - altura),
          width: bolinha,
          height: bolinha,
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.4)',
        }}
      />
    </span>
  );
}
