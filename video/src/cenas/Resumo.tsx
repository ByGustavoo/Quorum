import { Activity, ChevronLeft, ChevronRight, Copy, SquareTerminal, Timer, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { entradaItem, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Botao, CabecalhoCartao, Divisoria, IconeIndicador, Segmentado } from '../componentes/Interface';
import { cenas, resumo } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const destaques: { icone: LucideIcon; tom: 'destaque' | 'sucesso'; texto: string }[] = [
  { icone: Activity, tom: 'destaque', texto: 'O banco executou 2,9 milhões de consultas, 3,4% a mais que na semana anterior.' },
  { icone: Timer, tom: 'sucesso', texto: 'O tempo médio de execução ficou em 36,7 ms, 11,1% menor que na semana anterior.' },
  { icone: TrendingUp, tom: 'destaque', texto: 'O pico de volume foi na quinta-feira, 26 de novembro, com 511.222 consultas.' },
  { icone: SquareTerminal, tom: 'destaque', texto: 'A consulta que mais pesou respondeu por 34,5% do tempo do banco, com tempo médio de 253 ms.' },
];

const dias = [
  { rotulo: 'Seg — 23/11', valor: 475054 },
  { rotulo: 'Ter — 24/11', valor: 510822 },
  { rotulo: 'Qua — 25/11', valor: 476438 },
  { rotulo: 'Qui — 26/11', valor: 511222 },
  { rotulo: 'Sex — 27/11', valor: 454633 },
  { rotulo: 'Sáb — 28/11', valor: 261946 },
  { rotulo: 'Dom — 29/11', valor: 247218 },
];

const DESTAQUE = 3;
const ALTURA_BARRAS = 150;
const TETO = 520000;

export function Resumo() {
  const passo = usePasso();
  const pico = progresso(passo, resumo.pico, 10);

  return (
    <CenaDividida
      duracao={cenas.resumo.duracao}
      ladoTexto="direita"
      sobretitulo="RELATÓRIOS › RESUMO"
      titulo="A semana inteira"
      tituloDestaque="em quatro frases."
      subtitulo="Dia, semana ou mês fechados, com os destaques escritos e a comparação com o período anterior."
      inicioTitulo={resumo.titulo}
      inicioCartao={resumo.cartao}
      larguraTexto={620}
    >
      <Cartao estilo={{ width: 930, padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 22, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Segmentado opcoes={['Dia', 'Semana', 'Mês']} ativo={1} tamanho={17} />
          <span style={{ display: 'flex', gap: 6, color: cores.textoSecundario }}>
            <span style={{ display: 'flex', padding: 7, borderRadius: 9, border: `1.5px solid ${cores.bordaForte}` }}>
              <ChevronLeft size={20} />
            </span>
            <span style={{ display: 'flex', padding: 7, borderRadius: 9, border: `1.5px solid ${cores.borda}`, opacity: 0.4 }}>
              <ChevronRight size={20} />
            </span>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 21, fontWeight: 600, color: cores.texto }}>23 a 29 de novembro de 2026</span>
            <span style={{ fontSize: 15, color: cores.textoSecundario }}>Comparado com 16 a 22 de novembro de 2026</span>
          </span>
        </div>
        <Divisoria />
        <CabecalhoCartao titulo="Destaques" descricao="O que marcou o período, em poucas frases" tamanho={22} acao={<Botao icone={Copy} tamanho={16}>Copiar</Botao>} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {destaques.map(({ icone, tom, texto }, indice) => (
            <div key={texto} style={{ display: 'flex', alignItems: 'center', gap: 16, ...entradaItem(passo, resumo.destaques[indice] ?? 0) }}>
              <IconeIndicador icone={icone} tom={tom} tamanho={17} />
              <span style={{ fontSize: 19, lineHeight: 1.35, color: cores.texto }}>{texto}</span>
            </div>
          ))}
        </div>
        <Divisoria />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          <span style={{ fontSize: 17, color: cores.textoSecundario }}>Consultas executadas por dia</span>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: ALTURA_BARRAS, padding: '0 29px', borderBottom: `1.5px solid ${cores.borda}` }}>
            {dias.map(({ rotulo, valor }, indice) => {
              const t = progresso(passo, resumo.barras + indice * resumo.intervaloBarras, resumo.duracaoBarra);
              const altura = (valor / TETO) * ALTURA_BARRAS * t;
              return (
                <div key={rotulo} style={{ position: 'relative', width: 46, height: altura, borderRadius: '6px 6px 0 0', background: indice === DESTAQUE ? cores.grafico : 'rgba(59, 130, 246, 0.55)' }}>
                  {indice === DESTAQUE ? (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '100%',
                        left: '50%',
                        marginBottom: 8,
                        transform: `translate(-50%, ${misturar(8, 0, pico)}px)`,
                        opacity: pico,
                        fontFamily: fontes.numero,
                        fontSize: 16,
                        fontWeight: 600,
                        color: cores.texto,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      511,2 mil
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: 0, fontFamily: fontes.numero, fontSize: 14, color: cores.textoTerciario }}>
            {dias.map(({ rotulo }) => (
              <span key={rotulo} style={{ width: 104, textAlign: 'center', whiteSpace: 'nowrap' }}>{rotulo}</span>
            ))}
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
