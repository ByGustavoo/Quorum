import { ChevronRight, Download, Search } from 'lucide-react';
import { curvaEntradaSaida, entradaItem, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { Botao, SeloDesempenho, Sql } from '../componentes/Interface';
import type { Desempenho } from '../componentes/Interface';
import { Rolante } from '../componentes/Rolante';
import { cenas, consultas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const linhas: { sql: string; medio: string; execucoes: string; peso: number; desempenho: Desempenho }[] = [
  { sql: 'SELECT id, email FROM usuarios WHERE lower(email) = lower($1)', medio: '275 ms', execucoes: '23.851', peso: 34.4, desempenho: 'MODERADA' },
  { sql: 'SELECT * FROM pedidos WHERE cliente_id = $1 ORDER BY criado_em DESC', medio: '189 ms', execucoes: '28.621', peso: 28.4, desempenho: 'MODERADA' },
  { sql: 'SELECT p.*, e.quantidade FROM produtos p JOIN estoque e ON e.produto_id = p.id WHERE p.nome ILIKE $1', medio: '365 ms', execucoes: '5.724', peso: 11, desempenho: 'MODERADA' },
  { sql: 'SELECT sum(total) FROM pedidos WHERE status = $1 AND criado_em >= now() - interval $2', medio: '761 ms', execucoes: '1.908', peso: 7.6, desempenho: 'LENTA' },
  { sql: 'SELECT p.id, p.nome, p.preco FROM produtos p WHERE p.categoria_id = $1 AND p.ativo ORDER BY p.criado_em DESC LIMIT $2', medio: '12,7 ms', execucoes: '100.173', peso: 6.7, desempenho: 'RAPIDA' },
  { sql: 'SELECT c.id, c.nome, count(p.id) AS total_pedidos FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id ORDER BY total_pedidos DESC LIMIT $1', medio: '1,89 s', execucoes: '429', peso: 4.3, desempenho: 'LENTA' },
  { sql: 'UPDATE estoque SET quantidade = quantidade - $1 WHERE produto_id = $2', medio: '6,3 ms', execucoes: '42.931', peso: 1.4, desempenho: 'RAPIDA' },
  { sql: 'DELETE FROM sessoes WHERE expira_em < now()', medio: '2,37 s', execucoes: '95', peso: 1.2, desempenho: 'LENTA' },
];

const ALTURA_LINHA = 74;
const FILTROS = ['Todas', 'Rápidas', 'Moderadas', 'Lentas'];
const COLUNAS = '1fr 110px 110px 130px 140px 20px';

export function Consultas() {
  const passo = usePasso();
  const filtro = progresso(passo, consultas.filtro, consultas.duracaoFiltro, curvaEntradaSaida);
  const selecao = progresso(passo, consultas.clique + 2, 10);
  const filtrado = passo >= consultas.clique + 4;

  return (
    <CenaDividida
      duracao={cenas.consultas.duracao}
      ladoTexto="esquerda"
      sobretitulo="CONSULTAS SQL › TODAS"
      titulo="Ache as consultas"
      tituloDestaque="lentas num clique."
      subtitulo="Todas as consultas do período, com o tempo médio, as execuções e quanto cada uma pesa no tempo do banco."
      inicioTitulo={consultas.titulo}
      inicioCartao={consultas.cartao}
      larguraTexto={640}
      sobreposicao={<Cursor de={{ x: 1500, y: 300 }} paradas={[{ x: 1566, y: 205, clique: consultas.clique }]} saida={consultas.clique + 5} />}
    >
      <Cartao estilo={{ width: 980, marginLeft: 'auto', padding: 0, fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '24px 28px 16px' }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${cores.bordaControle}`, fontSize: 16, color: cores.textoTerciario }}>
            <Search size={18} /> Buscar no texto do SQL
          </span>
          <span style={{ position: 'relative', display: 'inline-flex', padding: 4, borderRadius: 11, background: cores.superficieSuave, border: `1px solid ${cores.borda}` }}>
            <span
              style={{
                position: 'absolute',
                top: 4,
                bottom: 4,
                left: misturar(4, 270, selecao),
                width: misturar(76, 80, selecao),
                borderRadius: 8,
                background: cores.segmentoAtivo,
              }}
            />
            {FILTROS.map((rotulo, indice) => {
              const ativo = filtrado ? indice === 3 : indice === 0;
              return (
                <span key={rotulo} style={{ position: 'relative', padding: '7px 13px', fontSize: 16, fontWeight: ativo ? 600 : 500, color: ativo ? cores.texto : cores.textoSecundario }}>
                  {rotulo}
                </span>
              );
            })}
          </span>
          <Botao icone={Download} tamanho={16}>Exportar CSV</Botao>
        </div>
        <div style={{ padding: '0 28px 12px', fontSize: 15, color: cores.textoSecundario }}>
          <Rolante itens={['42 consultas', '3 consultas']} trocas={[consultas.filtro]} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: COLUNAS, gap: 16, padding: '12px 28px', borderTop: `1.5px solid ${cores.borda}`, borderBottom: `1.5px solid ${cores.borda}`, fontSize: 14, color: cores.textoSecundario }}>
          <span>Consulta</span>
          <span style={{ textAlign: 'right' }}>Tempo médio</span>
          <span style={{ textAlign: 'right' }}>Execuções</span>
          <span style={{ textAlign: 'right', color: cores.texto }}>% do tempo total</span>
          <span>Desempenho</span>
          <span />
        </div>
        {linhas.map(({ sql, medio, execucoes, peso, desempenho }, indice) => {
          const sai = desempenho !== 'LENTA';
          const fator = sai ? 1 - filtro : 1;
          return (
            <div
              key={sql}
              style={{
                display: 'grid',
                gridTemplateColumns: COLUNAS,
                alignItems: 'center',
                gap: 16,
                height: ALTURA_LINHA * fator,
                padding: '0 28px',
                overflow: 'hidden',
                borderBottom: fator > 0.02 ? `1.5px solid ${cores.borda}` : 'none',
                ...entradaItem(passo, consultas.linhas[indice] ?? 0, 10),
                opacity: progresso(passo, consultas.linhas[indice] ?? 0, 12) * fator,
              }}
            >
              <Sql texto={sql} tamanho={15} estilo={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.45 }} />
              <span style={{ fontFamily: fontes.numero, fontSize: 16, color: cores.texto, textAlign: 'right' }}>{medio}</span>
              <span style={{ fontFamily: fontes.numero, fontSize: 16, color: cores.texto, textAlign: 'right' }}>{execucoes}</span>
              <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                <span style={{ fontFamily: fontes.numero, fontSize: 16, color: cores.texto }}>{peso.toFixed(1).replace('.', ',')}%</span>
                <span style={{ width: 80, height: 5, borderRadius: 3, background: cores.neutroSuave, overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${(peso / 40) * 100}%`, height: '100%', background: cores.grafico }} />
                </span>
              </span>
              <span>
                <SeloDesempenho desempenho={desempenho} tamanho={15} />
              </span>
              <ChevronRight size={18} color={cores.textoSecundario} />
            </div>
          );
        })}
      </Cartao>
    </CenaDividida>
  );
}
