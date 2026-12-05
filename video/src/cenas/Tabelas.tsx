import { Snowflake } from 'lucide-react';
import { contar, entradaItem, mola, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { CabecalhoCartao, Nome, Numero, Selo, formatarNumero } from '../componentes/Interface';
import { cenas, tabelas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const linhas = [
  { nome: 'auditoria', total: '2,9 GB', dados: 2150, indices: 509.2, toast: 312, selo: { tom: 'erro' as const, texto: 'Idade alta' } },
  { nome: 'itens_pedido', total: '859,5 MB', dados: 612, indices: 247.5, toast: 0, selo: null },
  { nome: 'notificacoes', total: '694,1 MB', dados: 520, indices: 80.1, toast: 94, selo: { tom: 'aviso' as const, texto: 'Precisa de VACUUM' } },
  { nome: 'pedidos', total: '609,6 MB', dados: 486, indices: 123.6, toast: 0, selo: { tom: 'info' as const, texto: 'Lida inteira' } },
  { nome: 'avaliacoes', total: '429,6 MB', dados: 302, indices: 81.6, toast: 46, selo: null },
  { nome: 'pagamentos', total: '353,8 MB', dados: 268, indices: 85.8, toast: 0, selo: null },
  { nome: 'usuarios', total: '310,2 MB', dados: 214, indices: 96.2, toast: 0, selo: { tom: 'info' as const, texto: 'Lida inteira' } },
];

const MAIOR = 2971.2;
const LARGURA_BARRA = 270;
const segmentos = [
  { chave: 'dados' as const, rotulo: 'Dados', total: '5,0 GB', cor: cores.grafico },
  { chave: 'indices' as const, rotulo: 'Índices', total: '1,4 GB', cor: cores.categoria2 },
  { chave: 'toast' as const, rotulo: 'TOAST', total: '461,0 MB', cor: cores.categoria3 },
];

export function Tabelas() {
  const passo = usePasso();
  const total = contar(passo, tabelas.total, 24, 6.9);
  const ponto = mola(passo, tabelas.ponto, 150, 16);
  const medidor = progresso(passo, tabelas.medidor, tabelas.duracaoMedidor);

  return (
    <CenaDividida
      duracao={cenas.tabelas.duracao}
      ladoTexto="direita"
      sobretitulo="OBJETOS DO BANCO › TABELAS"
      titulo="Veja o problema"
      tituloDestaque="antes do VACUUM."
      subtitulo="Espaço, linhas mortas, tabelas lidas inteiras e a idade das transações, antes que o autovacuum precise forçar um VACUUM."
      inicioTitulo={tabelas.titulo}
      inicioCartao={tabelas.cartao}
      larguraTexto={620}
    >
      <Cartao estilo={{ width: 930, padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 16, fontFamily: fontes.interface }}>
        <CabecalhoCartao titulo="Onde está o espaço" descricao="As maiores tabelas pelo espaço em disco, separado em dados, índices e TOAST" tamanho={22} />
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Numero tamanho={44} unidade="GB">{formatarNumero(total, 1)}</Numero>
            <span style={{ fontSize: 15, color: cores.textoSecundario }}>em 19 tabelas, 89% nas 7 maiores</span>
          </span>
          <span style={{ display: 'flex', gap: 18, fontSize: 15, color: cores.textoSecundario }}>
            {segmentos.map(({ rotulo, total: tamanho, cor }) => (
              <span key={rotulo} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: cor }} />
                {rotulo} <span style={{ fontFamily: fontes.numero, color: cores.texto }}>{tamanho}</span>
              </span>
            ))}
          </span>
        </div>
        {linhas.map(({ nome, total: tamanho, selo, ...partes }, indice) => {
          const t = progresso(passo, tabelas.linhas[indice] ?? 0, tabelas.duracaoBarra);
          return (
            <div key={nome} style={{ display: 'grid', gridTemplateColumns: '240px 170px 1fr 96px', alignItems: 'center', gap: 14, ...entradaItem(passo, tabelas.linhas[indice] ?? 0, 8) }}>
              <Nome esquema="public" nome={nome} tamanho={16} />
              <span>{selo ? <Selo tom={selo.tom} tamanho={13}>{selo.texto}</Selo> : null}</span>
              <span style={{ display: 'flex', gap: 2, width: LARGURA_BARRA }}>
                {segmentos.map(({ chave, cor }) =>
                  partes[chave] > 0 ? <span key={chave} style={{ height: 10, width: (partes[chave] / MAIOR) * LARGURA_BARRA * t, borderRadius: 3, background: cor }} /> : null,
                )}
              </span>
              <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto, textAlign: 'right' }}>{tamanho}</span>
            </div>
          );
        })}
        <div
          style={{
            display: 'flex',
            gap: 16,
            marginTop: 6,
            padding: '16px 18px',
            borderRadius: 14,
            background: cores.erroSuave,
            border: `1.5px solid ${cores.erro}44`,
            opacity: ponto,
            transform: `translateY(${misturar(24, 0, ponto)}px)`,
          }}
        >
          <Snowflake size={22} color={cores.erro} style={{ flexShrink: 0, marginTop: 2 }} />
          <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: 16, lineHeight: 1.4, color: cores.texto }}>
              A partição <b style={{ fontFamily: fontes.numero, fontWeight: 600 }}>auditoria_2020</b> chegou a 64% do limite de congelamento. No limite, o autovacuum força um VACUUM que percorre a partição inteira e não para quando outro comando precisa dela.
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ flex: 1, height: 10, borderRadius: 5, background: cores.neutroSuave, overflow: 'hidden' }}>
                <span style={{ display: 'block', width: `${64 * medidor}%`, height: '100%', borderRadius: 5, background: cores.erro }} />
              </span>
              <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto, whiteSpace: 'nowrap' }}>{formatarNumero(128.6 * medidor, 1)} mi de 200 mi</span>
            </span>
          </span>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
