import { Check, Copy, DatabaseZap, Lightbulb, ListTree, Rows3, Timer, TriangleAlert, Workflow } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { entradaItem, misturar, pressao, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { IconeIndicador, Numero, Sql } from '../componentes/Interface';
import { cenas, COMANDO_INDICE, planos } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const indicadores: { rotulo: string; icone: LucideIcon; valor: string; unidade?: string; apoio: string }[] = [
  { rotulo: 'Tempo de execução', icone: Timer, valor: '272', unidade: 'ms', apoio: 'Registrado em 3 de dezembro, às 21:41' },
  { rotulo: 'Planejamento médio', icone: Workflow, valor: '0,21', unidade: 'ms', apoio: 'Menos de 0,1% da execução' },
  { rotulo: 'Linhas devolvidas', icone: Rows3, valor: '1', apoio: 'O planejador esperava 4.120 linhas' },
  { rotulo: 'Dados lidos', icone: DatabaseZap, valor: '214,0', unidade: 'MB', apoio: '17,5% já estavam no cache' },
];

const detalhes = [
  { rotulo: 'Lidas', valor: '824.000' },
  { rotulo: 'Descartadas pelo filtro', valor: '823.999' },
  { rotulo: 'Erro da estimativa', valor: '4.120 vezes' },
];

const COLUNAS_ETAPA = 'minmax(0, 1fr) 300px 130px';

const diagnostico = [
  'Seq Scan em usuarios é a etapa que mais pesa: 99,6% do tempo de execução, 271 ms de 272 ms.',
  'Seq Scan em usuarios lê a tabela inteira, 824.000 linhas, e o filtro descarta 99,9% delas.',
];

export function Planos() {
  const passo = usePasso();
  const barra = progresso(passo, planos.barra, planos.duracaoBarra);
  const revelado = progresso(passo, planos.comando, planos.duracaoComando);
  const copiado = passo >= planos.clique + 2;
  const sugestao = progresso(passo, planos.sugestao, 14);

  return (
    <CenaDividida
      duracao={cenas.planos.duracao}
      ladoTexto="esquerda"
      sobretitulo="CONSULTAS SQL › PLANOS DE EXECUÇÃO"
      titulo="Onde o tempo"
      tituloDestaque="é gasto e por quê."
      subtitulo="A árvore do plano mostra a etapa que pesa, explica o motivo e sugere o índice que resolve."
      inicioTitulo={planos.titulo}
      inicioCartao={planos.cartao}
      larguraTexto={600}
      sobreposicao={<Cursor de={{ x: 1600, y: 1040 }} paradas={[{ x: 1712, y: 764, clique: planos.clique }]} saida={planos.clique + 24} />}
    >
      <Cartao estilo={{ width: 1010, marginLeft: 'auto', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 16, fontFamily: fontes.interface }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
          {indicadores.map(({ rotulo, icone, valor, unidade, apoio }, indice) => (
            <div key={rotulo} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 16px', borderLeft: indice === 0 ? 'none' : `1.5px solid ${cores.borda}`, ...entradaItem(passo, planos.indicadores[indice] ?? 0) }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 14, color: cores.texto, whiteSpace: 'nowrap' }}>
                <IconeIndicador icone={icone} tamanho={14} />
                {rotulo}
              </span>
              <Numero tamanho={28} unidade={unidade}>{valor}</Numero>
              <span style={{ fontSize: 13, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>{apoio}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden', ...entradaItem(passo, planos.etapa) }}>
          <div style={{ display: 'grid', gridTemplateColumns: COLUNAS_ETAPA, gap: 18, padding: '10px 20px', fontSize: 13, color: cores.textoSecundario, borderBottom: `1.5px solid ${cores.borda}` }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <IconeIndicador icone={ListTree} tamanho={14} />
              Etapa
            </span>
            <span style={{ textAlign: 'right' }}>Tempo próprio</span>
            <span style={{ textAlign: 'right' }}>Linhas</span>
          </div>
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 20px 16px', background: cores.destaqueSuave }}>
            <span style={{ position: 'absolute', left: 6, top: 10, bottom: 10, width: 3, borderRadius: 3, background: cores.destaque }} />
            <div style={{ display: 'grid', gridTemplateColumns: COLUNAS_ETAPA, gap: 18, alignItems: 'start' }}>
              <span style={{ display: 'flex', gap: 18 }}>
                <span style={{ width: 8, height: 8, marginTop: 9, borderRadius: '50%', background: cores.destaque, flexShrink: 0 }} />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ fontSize: 20, fontWeight: 600, color: cores.texto }}>Seq Scan</span>
                  <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.textoSecundario }}>usuarios — Filtro (lower((email)::text) = lower($1))</span>
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, height: 28 }}>
                <span style={{ width: 130, height: 8, borderRadius: 4, background: cores.neutroSuave, overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${99.6 * barra}%`, height: '100%', borderRadius: 4, background: cores.grafico }} />
                </span>
                <span style={{ fontFamily: fontes.numero, fontSize: 17, fontWeight: 600, color: cores.texto, minWidth: 62, textAlign: 'right' }}>{Math.round(271 * barra)} ms</span>
                <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.textoSecundario, minWidth: 54, textAlign: 'right' }}>{(99.6 * barra).toFixed(1).replace('.', ',')}%</span>
              </span>
              <span style={{ fontFamily: fontes.numero, fontSize: 17, fontWeight: 600, color: cores.texto, lineHeight: '28px', textAlign: 'right' }}>1</span>
            </div>
            <div style={{ display: 'flex', gap: 10, paddingLeft: 26 }}>
              {detalhes.map(({ rotulo, valor }, indice) => (
                <span key={rotulo} style={{ display: 'flex', alignItems: 'baseline', gap: 7, padding: '6px 10px', borderRadius: 9, background: cores.superficie, ...entradaItem(passo, planos.linhas[indice] ?? 0, 8) }}>
                  <span style={{ fontSize: 13, color: cores.textoSecundario }}>{rotulo}:</span>
                  <span style={{ fontFamily: fontes.numero, fontSize: 15, fontWeight: 600, color: indice === 1 ? cores.erro : cores.texto }}>{valor}</span>
                </span>
              ))}
              <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '6px 10px', borderRadius: 9, background: cores.avisoSuave, fontSize: 13, color: cores.aviso, whiteSpace: 'nowrap', ...entradaItem(passo, (planos.linhas[2] ?? 0) + 4, 8) }}>
                <TriangleAlert size={14} /> Esperava <span style={{ fontFamily: fontes.numero, fontWeight: 600 }}>4.120</span>
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ fontSize: 19, fontWeight: 600, color: cores.texto, ...entradaItem(passo, (planos.diagnostico[0] ?? 0) - 4) }}>Diagnóstico</span>
          {diagnostico.map((frase, indice) => (
            <span key={frase} style={{ display: 'flex', gap: 12, fontSize: 16, lineHeight: 1.4, color: cores.texto, ...entradaItem(passo, planos.diagnostico[indice] ?? 0) }}>
              <span style={{ width: 6, height: 6, marginTop: 9, borderRadius: '50%', background: cores.aviso, flexShrink: 0 }} />
              {frase}
            </span>
          ))}
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            padding: '16px 20px',
            borderRadius: 14,
            border: `1.5px solid ${cores.sucesso}44`,
            background: cores.sucessoSuave,
            opacity: sugestao,
            transform: `translateY(${misturar(16, 0, sugestao)}px)`,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 600, color: cores.texto }}>
            <Lightbulb size={19} color={cores.sucesso} /> Índices sugeridos
            <span style={{ fontWeight: 400, fontSize: 15, color: cores.textoSecundario }}>Comandos para avaliar e executar por conta própria</span>
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', borderRadius: 10, background: cores.fundo, border: `1.5px solid ${cores.borda}` }}>
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', clipPath: revelado >= 1 ? undefined : `inset(0 ${(1 - revelado) * 100}% 0 0)`, opacity: Math.min(revelado * 3, 1) }}>
                <Sql texto={COMANDO_INDICE} tamanho={14.5} estilo={{ whiteSpace: 'nowrap' }} />
              </span>
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 14px',
                borderRadius: 9,
                border: `1.5px solid ${copiado ? cores.sucesso : cores.bordaForte}`,
                color: copiado ? cores.sucesso : cores.texto,
                fontSize: 16,
                fontWeight: 550,
                transform: `scale(${pressao(passo, planos.clique)})`,
                minWidth: 112,
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {copiado ? <Check size={17} strokeWidth={2.6} /> : <Copy size={17} />}
              {copiado ? 'Copiado' : 'Copiar'}
            </span>
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
