import { CircleX, Copy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { contar, entradaItem, mola, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Divisoria, Nome, Numero, Selo, formatarNumero } from '../componentes/Interface';
import { cenas, indices } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const situacoes = [
  { rotulo: 'Lidos ou garantem unicidade', quantidade: 34, tamanho: '960,8 MB', mb: 960.8, cor: cores.grafico },
  { rotulo: 'Sem leitura em 30 dias', quantidade: 3, tamanho: '354,4 MB', mb: 354.4, cor: cores.aviso },
  { rotulo: 'Duplicados ou redundantes', quantidade: 2, tamanho: '63,0 MB', mb: 63, cor: cores.categoria2 },
  { rotulo: 'Inválidos', quantidade: 1, tamanho: '40,0 MB', mb: 40, cor: cores.erro },
  { rotulo: 'Em observação', quantidade: 1, tamanho: '96,0 kB', mb: 2, cor: cores.graficoReferencia },
];

const TOTAL_MB = situacoes.reduce((soma, { mb }) => soma + mb, 0);

const pontos: { icone: LucideIcon; tom: 'erro' | 'aviso'; selo: string; nome: string; texto: string }[] = [
  {
    icone: CircleX,
    tom: 'erro',
    selo: 'Inválido',
    nome: 'pedidos_cliente_id_idx',
    texto: 'Está inválido: um CREATE INDEX CONCURRENTLY ou REINDEX CONCURRENTLY não terminou. O planejador não o usa, mas as gravações em pedidos ainda o atualizam.',
  },
  {
    icone: Copy,
    tom: 'aviso',
    selo: 'Duplicado',
    nome: 'usuarios_email_idx',
    texto: 'Repete usuarios_email_key: mesma tabela, mesmas colunas e mesmo método. Ocupa 39,5 MB e é atualizado pelas inserções em usuarios e pelas atualizações que não são HOT.',
  },
];

export function Indices() {
  const passo = usePasso();
  const total = contar(passo, indices.total, 24, 1.4);
  const inutil = progresso(passo, indices.inutil, 14);

  return (
    <CenaDividida
      duracao={cenas.indices.duracao}
      ladoTexto="esquerda"
      sobretitulo="OBJETOS DO BANCO › ÍNDICES"
      titulo="Índice que"
      tituloDestaque="só ocupa espaço."
      subtitulo="Índices inválidos, duplicados ou sem leitura ocupam espaço, não ajudam nenhuma consulta e ainda pesam nas gravações."
      inicioTitulo={indices.titulo}
      inicioCartao={indices.cartao}
      larguraTexto={580}
    >
      <Cartao estilo={{ width: 1000, marginLeft: 'auto', padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 20, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Numero tamanho={46} unidade="GB">{formatarNumero(total, 1)}</Numero>
            <span style={{ fontSize: 16, color: cores.textoSecundario }}>em 41 índices</span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, opacity: inutil, transform: `translateY(${misturar(10, 0, inutil)}px)` }}>
            <Numero tamanho={46} cor={cores.aviso} unidade="MB">457,4</Numero>
            <span style={{ fontSize: 16, color: cores.textoSecundario }}>em 6 índices que não ajudam nenhuma consulta, 32% do total</span>
          </span>
        </div>
        <div style={{ display: 'flex', height: 18, gap: 3, borderRadius: 6, overflow: 'hidden' }}>
          {situacoes.map(({ rotulo, mb, cor }, indice) => {
            const t = progresso(passo, indices.segmentos[indice] ?? 0, indices.duracaoSegmento);
            return <span key={rotulo} style={{ width: `${(mb / TOTAL_MB) * 100 * t}%`, minWidth: t > 0 ? 4 : 0, background: cor, borderRadius: 3 }} />;
          })}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 34, rowGap: 10 }}>
          {situacoes.map(({ rotulo, quantidade, tamanho, cor }, indice) => (
            <span key={rotulo} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 16, color: cores.texto, ...entradaItem(passo, (indices.segmentos[indice] ?? 0) + 4, 8) }}>
              <span style={{ width: 11, height: 11, borderRadius: 3, background: cor, flexShrink: 0 }} />
              {rotulo}
              <span style={{ marginLeft: 'auto', fontFamily: fontes.numero, fontSize: 15, color: cores.textoSecundario }}>{quantidade}</span>
              <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto, minWidth: 86, textAlign: 'right' }}>{tamanho}</span>
            </span>
          ))}
        </div>
        <Divisoria />
        <span style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 21, fontWeight: 600, color: cores.texto }}>
          Pontos de atenção
          <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.aviso, background: cores.avisoSuave, padding: '2px 9px', borderRadius: 7 }}>5</span>
        </span>
        {pontos.map(({ icone: Icone, tom, selo, nome, texto }, indice) => {
          const entrada = mola(passo, indices.pontos[indice] ?? 0, 160, 16);
          return (
            <div
              key={nome}
              style={{
                display: 'flex',
                gap: 16,
                padding: '16px 18px',
                borderRadius: 14,
                background: cores.superficieSuave,
                border: `1.5px solid ${cores.borda}`,
                opacity: entrada,
                transform: `translateX(${misturar(40, 0, entrada)}px)`,
              }}
            >
              <Icone size={22} color={tom === 'erro' ? cores.erro : cores.aviso} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Nome esquema="public" nome={nome} tamanho={17} />
                  <Selo tom={tom} tamanho={14}>{selo}</Selo>
                </span>
                <span style={{ fontSize: 15, lineHeight: 1.4, color: cores.textoSecundario }}>{texto}</span>
              </span>
            </div>
          );
        })}
      </Cartao>
    </CenaDividida>
  );
}
