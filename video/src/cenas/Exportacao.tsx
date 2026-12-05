import { Check, Download } from 'lucide-react';
import { entradaItem, misturar, mola, pressao, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { EstadoDoBotao } from '../componentes/EstadoDoBotao';
import { Botao } from '../componentes/Interface';
import { Rolante } from '../componentes/Rolante';
import { cenas, exportacao } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const blocos = [
  { rotulo: 'Evolução', descricao: 'Volume e tempo médio em cada dia ou hora', linhas: '7 linhas' },
  { rotulo: 'Consultas', descricao: 'As que mais pesaram, com o tempo médio e a variação', linhas: '10 linhas' },
  { rotulo: 'Desempenho', descricao: 'Execuções e tempo do banco por faixa', linhas: '3 linhas' },
  { rotulo: 'Indicadores', descricao: 'Totais do período e a variação contra o anterior', linhas: '6 linhas' },
];

const formatos = [
  { rotulo: 'CSV', descricao: 'Um arquivo por bloco, para abrir em planilha.' },
  { rotulo: 'JSON', descricao: 'Um arquivo com os campos do relatório, para outros sistemas.' },
  { rotulo: 'Markdown', descricao: 'Um documento com tabelas, para wiki, chamado ou pull request.' },
];

const X_CAIXA = 862;
const Y_PRIMEIRA_CAIXA = 376;
const PASSO_CAIXA = 55;
const Y_CSV = 634;
const X_BAIXAR = 1690;
const Y_BAIXAR = 812;

const LINHAS_CSV = [
  'Dia;Consultas;Tempo médio (ms);Origem dos dados',
  '2026-11-23;475054;36,2;Demonstração',
  '2026-11-24;510822;36,5;Demonstração',
  '2026-11-25;476438;36;Demonstração',
  '2026-11-26;511222;39,7;Demonstração',
  '2026-11-27;454633;37,9;Demonstração',
  '2026-11-28;261946;32,8;Demonstração',
  '2026-11-29;247218;34,5;Demonstração',
];

export function Exportacao() {
  const passo = usePasso();

  return (
    <CenaDividida
      duracao={cenas.exportacao.duracao}
      ladoTexto="esquerda"
      sobretitulo="RELATÓRIOS › EXPORTAÇÃO"
      titulo="Leve os números"
      tituloDestaque="para onde quiser."
      subtitulo="CSV para a planilha, JSON para outros sistemas e Markdown para a wiki ou o pull request."
      inicioTitulo={exportacao.titulo}
      inicioCartao={exportacao.cartao}
      larguraTexto={600}
      sobreposicao={
        <Cursor
          de={{ x: 1180, y: 1010 }}
          paradas={[
            ...exportacao.blocos.map((clique, indice) => ({ x: X_CAIXA, y: Y_PRIMEIRA_CAIXA + indice * PASSO_CAIXA, clique })),
            { x: X_CAIXA + 12, y: Y_CSV, clique: exportacao.formato },
            { x: X_BAIXAR, y: Y_BAIXAR, clique: exportacao.clique },
          ]}
          saida={exportacao.clique + 14}
        />
      }
    >
      <Cartao estilo={{ width: 1000, marginLeft: 'auto', padding: 0, display: 'flex', fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ width: 470, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12, padding: '30px 30px', borderRight: `1.5px solid ${cores.borda}` }}>
          <span style={{ fontSize: 22, fontWeight: 600, color: cores.texto }}>O que exportar</span>
          <span style={{ fontSize: 15, color: cores.textoSecundario, marginTop: -6 }}>Escolha os blocos do resumo e o formato do arquivo</span>
          <span style={{ fontSize: 14, color: cores.textoTerciario, marginTop: 6 }}>Conteúdo</span>
          {blocos.map(({ rotulo, descricao, linhas }, indice) => {
            const marcado = mola(passo, (exportacao.blocos[indice] ?? 0) + 2, 260, 14);
            return (
              <div key={rotulo} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: 6, flexShrink: 0, background: marcado > 0.5 ? cores.acao : 'transparent', border: `1.5px solid ${marcado > 0.5 ? cores.acao : cores.bordaControle}` }}>
                  <Check size={16} strokeWidth={3} color="#ffffff" style={{ transform: `scale(${marcado})` }} />
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
                  <span style={{ fontSize: 18, fontWeight: 550, color: cores.texto }}>{rotulo}</span>
                  <span style={{ fontSize: 14, color: cores.textoSecundario }}>{descricao}</span>
                </span>
                <span style={{ fontFamily: fontes.numero, fontSize: 14, color: cores.textoTerciario }}>{linhas}</span>
              </div>
            );
          })}
          <span style={{ fontSize: 14, color: cores.textoTerciario, marginTop: 8 }}>Formato</span>
          {formatos.map(({ rotulo, descricao }, indice) => {
            const ativo = indice === 0;
            const t = progresso(passo, exportacao.formato + 2, 10);
            return (
              <div key={rotulo} style={{ display: 'flex', gap: 12, padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${ativo && t > 0.5 ? cores.destaque : cores.borda}`, background: ativo ? `rgba(91, 156, 255, ${0.08 * t})` : 'transparent' }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20, height: 20, marginTop: 2, borderRadius: '50%', flexShrink: 0, border: `1.5px solid ${ativo && t > 0.5 ? cores.destaque : cores.bordaControle}` }}>
                  {ativo ? <span style={{ width: 10, height: 10, borderRadius: '50%', background: cores.destaque, transform: `scale(${t})` }} /> : null}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto }}>{rotulo}</span>
                  <span style={{ fontSize: 14, color: cores.textoSecundario }}>{descricao}</span>
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 14, padding: '30px 30px' }}>
          <span style={{ fontSize: 22, fontWeight: 600, color: cores.texto }}>Prévia</span>
          <span style={{ fontSize: 15, color: cores.textoSecundario, marginTop: -8 }}>As primeiras linhas de cada arquivo</span>
          <span style={{ display: 'flex', gap: 6 }}>
            {['Evolução', 'Consultas', 'Desempenho', 'Indicadores'].map((aba, indice) => (
              <span key={aba} style={{ padding: '5px 11px', borderRadius: 8, fontSize: 14, fontWeight: indice === 0 ? 600 : 500, color: indice === 0 ? cores.texto : cores.textoSecundario, background: indice === 0 ? cores.segmentoAtivo : 'transparent' }}>
                {aba}
              </span>
            ))}
          </span>
          <span style={{ fontFamily: fontes.numero, fontSize: 13.5, color: cores.texto, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>quorum-resumo-semana-2026-11-23-evolucao-demonstracao.csv</span>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px', borderRadius: 10, background: cores.fundo, border: `1.5px solid ${cores.borda}` }}>
            {LINHAS_CSV.map((linha, indice) => (
              <span key={linha} style={{ fontFamily: fontes.numero, fontSize: 15, color: indice === 0 ? cores.textoSecundario : cores.texto, whiteSpace: 'nowrap', ...entradaItem(passo, exportacao.linhas + indice * exportacao.intervaloLinhas, 6) }}>
                {linha}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 16, color: cores.textoSecundario, opacity: progresso(passo, exportacao.formato + 2, 10) }}>4 arquivos CSV</span>
            <Botao variante="primario" icone={passo >= exportacao.clique + 2 ? undefined : Download} tamanho={17} escala={pressao(passo, exportacao.clique)} estilo={{ minWidth: 214, opacity: misturar(0.45, 1, progresso(passo, exportacao.formato + 2, 10)) }}>
              <EstadoDoBotao clique={exportacao.clique} sucesso={exportacao.sucesso} tamanho={20}>
                <Rolante itens={['Baixar', 'Baixar 1 arquivo', 'Baixar 2 arquivos', 'Baixar 3 arquivos', 'Baixar 4 arquivos']} trocas={exportacao.blocos.map((clique) => clique + 2)} />
              </EstadoDoBotao>
            </Botao>
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
