import { CircleAlert } from 'lucide-react';
import { chegada, entradaItem, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { CabecalhoCartao, Nome } from '../componentes/Interface';
import { cenas, visoes } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const materializadas = [
  { nome: 'vendas_diarias', frescor: 8 / 72, rotulo: 'há 8h', cor: cores.texto },
  { nome: 'resumo_avaliacoes', frescor: null, rotulo: 'Sem registro', cor: cores.aviso },
  { nome: 'estoque_por_categoria', frescor: null, rotulo: 'Sem dados', cor: cores.erro },
];

const leituras = [
  { esquema: 'public', nome: 'produtos_ativos', valor: 406.1 },
  { esquema: 'public', nome: 'notificacoes_nao_lidas', valor: 211.9 },
  { esquema: 'public', nome: 'categorias_ativas', valor: 79.5 },
  { esquema: 'relatorios', nome: 'resumo_avaliacoes', valor: 61.8 },
  { esquema: 'public', nome: 'entregas_pendentes', valor: 7.9 },
  { esquema: 'public', nome: 'estoque_disponivel', valor: 0 },
  { esquema: 'relatorios', nome: 'vendas_diarias', valor: 0 },
];

const LARGURA_BARRA = 330;

export function Visoes() {
  const passo = usePasso();
  const ponto = chegada(passo, visoes.ponto, 26);

  return (
    <CenaDividida
      duracao={cenas.visoes.duracao}
      ladoTexto="direita"
      sobretitulo="OBJETOS DO BANCO › VIEWS"
      titulo="Views atualizadas"
      tituloDestaque="e realmente lidas."
      subtitulo="Há quanto tempo cada view materializada foi atualizada, quantas vezes cada view foi lida e quais ninguém usa."
      inicioTitulo={visoes.titulo}
      inicioCartao={visoes.cartao}
      larguraTexto={600}
    >
      <div style={{ position: 'relative', width: 930 }}>
        <Cartao estilo={{ padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 18, fontFamily: fontes.interface }}>
          <CabecalhoCartao titulo="Atualização e leitura" descricao="Há quanto tempo cada view materializada foi atualizada e quantas vezes cada view foi lida em 30 dias" tamanho={22} />
          <span style={{ fontSize: 15, color: cores.textoTerciario }}>Dados guardados das views materializadas</span>
          {materializadas.map(({ nome, frescor, rotulo, cor }, indice) => {
            const t = progresso(passo, visoes.frescor[indice] ?? 0, visoes.duracaoBarra);
            return (
              <div key={nome} style={{ display: 'grid', gridTemplateColumns: '360px 1fr 120px', alignItems: 'center', gap: 18, ...entradaItem(passo, visoes.frescor[indice] ?? 0, 8) }}>
                <Nome esquema="relatorios" nome={nome} tamanho={16} />
                <span style={{ position: 'relative', height: 10, borderRadius: 5, background: cores.neutroSuave }}>
                  <span style={{ position: 'absolute', left: '33%', top: -5, bottom: -5, width: 1.5, background: cores.bordaControle }} />
                  {frescor !== null ? <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${frescor * 100 * t}%`, borderRadius: 5, background: cores.grafico }} /> : null}
                </span>
                <span style={{ fontSize: 15, fontWeight: 500, color: cor, textAlign: 'right', whiteSpace: 'nowrap' }}>{rotulo}</span>
              </div>
            );
          })}
          <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr 120px', gap: 18, marginTop: -8 }}>
            <span />
            <span style={{ display: 'flex', justifyContent: 'space-between', fontFamily: fontes.numero, fontSize: 13, color: cores.textoTerciario }}>
              <span>agora</span>
              <span style={{ marginLeft: '6%' }}>24 h</span>
              <span>72 h+</span>
            </span>
          </div>
          <span style={{ fontSize: 15, color: cores.textoTerciario, marginTop: 4 }}>Leituras em 30 dias</span>
          {leituras.map(({ esquema, nome, valor }, indice) => {
            const t = progresso(passo, visoes.leituras[indice] ?? 0, visoes.duracaoBarra);
            return (
              <div key={nome} style={{ display: 'grid', gridTemplateColumns: '360px 1fr 120px', alignItems: 'center', gap: 18, ...entradaItem(passo, visoes.leituras[indice] ?? 0, 8) }}>
                <Nome esquema={esquema} nome={nome} tamanho={16} />
                <span style={{ height: 10, width: LARGURA_BARRA, borderRadius: 5, background: valor > 0 ? 'transparent' : cores.neutroSuave }}>
                  <span style={{ display: 'block', height: '100%', width: `${Math.max((valor / 406.1) * 100, valor > 0 ? 2 : 0) * t}%`, borderRadius: 5, background: cores.grafico }} />
                </span>
                <span style={{ fontFamily: valor > 0 ? fontes.numero : fontes.interface, fontSize: 15, color: valor > 0 ? cores.texto : cores.aviso, textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {valor > 0 ? `${valor.toFixed(1).replace('.', ',')} mil` : 'Sem leitura'}
                </span>
              </div>
            );
          })}
        </Cartao>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 'calc(100% + 18px)',
            width: 620,
            display: 'flex',
            gap: 14,
            padding: '18px 20px',
            borderRadius: 16,
            background: cores.superficieElevada,
            border: `1.5px solid ${cores.bordaForte}`,
            boxShadow: '0 30px 60px -20px rgba(0, 0, 0, 0.9)',
            fontFamily: fontes.interface,
            opacity: ponto,
            transform: `translateY(${misturar(30, 0, ponto)}px) scale(${misturar(0.92, 1, ponto)})`,
          }}
        >
          <CircleAlert size={22} color={cores.aviso} style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Nome esquema="relatorios" nome="resumo_avaliacoes" tamanho={16} />
            <span style={{ fontSize: 15, lineHeight: 1.4, color: cores.textoSecundario }}>
              Lida 61.802 vezes nos últimos 30 dias sem nenhuma atualização registrada no período. Quem a lê recebe dados de antes disso.
            </span>
          </span>
        </div>
      </div>
    </CenaDividida>
  );
}
