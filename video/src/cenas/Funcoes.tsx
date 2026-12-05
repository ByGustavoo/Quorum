import { Hourglass, ShieldAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { entradaItem, mola, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { CabecalhoCartao, Divisoria, Duracao, Nome, Numero, Selo } from '../componentes/Interface';
import { cenas, funcoes } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const linhas = [
  { nome: 'avisar_sessoes_expiradas()', segundos: 2753, rotulo: '45 min 53 s' },
  { nome: 'calcular_total_pedido(bigint)', segundos: 140, rotulo: '2 min 20 s' },
  { nome: 'calcular_frete(text, numeric)', segundos: 58.87, rotulo: '58,87 s' },
  { nome: 'validar_estoque()', segundos: 20.27, rotulo: '20,27 s' },
  { nome: 'definir_atualizado_em()', segundos: 14.15, rotulo: '14,15 s' },
];

const pontos: { icone: LucideIcon; tom: 'erro' | 'aviso'; selo: string; nome: string; texto: string }[] = [
  {
    icone: ShieldAlert,
    tom: 'erro',
    selo: 'Risco de segurança',
    nome: 'arquivar_pedidos_antigos(integer)',
    texto: 'Roda com os privilégios de postgres e não fixa o search_path. Quem puder criar uma tabela ou uma função num esquema do caminho de busca de quem o chama consegue fazer o procedimento usar o objeto dele, com os privilégios de postgres.',
  },
  {
    icone: Hourglass,
    tom: 'aviso',
    selo: 'Pesada',
    nome: 'avisar_sessoes_expiradas()',
    texto: 'Cada chamada leva 1,10 s em média. Foram 2.503 chamadas nos últimos 30 dias, 45 min 53 s no total. Ela roda dentro de cada comando que dispara o gatilho sessoes_avisar_expiradas, em sessoes, e esse tempo entra no tempo do comando.',
  },
];

const LARGURA_BARRA = 360;

export function Funcoes() {
  const passo = usePasso();

  return (
    <CenaDividida
      duracao={cenas.funcoes.duracao}
      ladoTexto="esquerda"
      sobretitulo="OBJETOS DO BANCO › FUNÇÕES"
      titulo="O código"
      tituloDestaque="também pesa."
      subtitulo="O tempo de cada função e procedimento, quem depende de cada um e os riscos de segurança no caminho."
      inicioTitulo={funcoes.titulo}
      inicioCartao={funcoes.cartao}
      larguraTexto={560}
    >
      <Cartao estilo={{ width: 1000, marginLeft: 'auto', padding: '30px 34px', display: 'flex', flexDirection: 'column', gap: 16, fontFamily: fontes.interface }}>
        <CabecalhoCartao titulo="Onde vai o tempo das funções" descricao="As que mais gastaram tempo em 30 dias" tamanho={22} />
        <span style={{ display: 'flex', alignItems: 'baseline', gap: 14, ...entradaItem(passo, funcoes.total) }}>
          <Numero tamanho={44}>
            <Duracao texto="48 min 48 s" />
          </Numero>
          <span style={{ fontSize: 16, color: cores.textoSecundario }}>em 2,4 mi chamadas de 10 funções medidas</span>
        </span>
        {linhas.map(({ nome, segundos, rotulo }, indice) => {
          const t = progresso(passo, funcoes.linhas[indice] ?? 0, funcoes.duracaoBarra);
          return (
            <div key={nome} style={{ display: 'grid', gridTemplateColumns: '380px 1fr 120px', alignItems: 'center', gap: 16, ...entradaItem(passo, funcoes.linhas[indice] ?? 0, 8) }}>
              <Nome esquema="public" nome={nome} tamanho={16} />
              <span style={{ width: LARGURA_BARRA, height: 10, borderRadius: 5 }}>
                <span style={{ display: 'block', height: '100%', width: Math.max((segundos / 2753) * LARGURA_BARRA, 4) * t, borderRadius: 5, background: cores.grafico }} />
              </span>
              <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto, textAlign: 'right', whiteSpace: 'nowrap' }}>
                <Duracao texto={rotulo} />
              </span>
            </div>
          );
        })}
        <Divisoria estilo={{ margin: '4px 0' }} />
        {pontos.map(({ icone: Icone, tom, selo, nome, texto }, indice) => {
          const entrada = mola(passo, funcoes.risco + indice * 10, 160, 16);
          return (
            <div
              key={selo}
              style={{
                display: 'flex',
                gap: 16,
                padding: '16px 18px',
                borderRadius: 14,
                background: tom === 'erro' ? cores.erroSuave : cores.superficieSuave,
                border: `1.5px solid ${tom === 'erro' ? `${cores.erro}44` : cores.borda}`,
                opacity: entrada,
                transform: `translateX(${misturar(40, 0, entrada)}px)`,
              }}
            >
              <Icone size={22} color={tom === 'erro' ? cores.erro : cores.aviso} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Nome esquema="public" nome={nome} tamanho={16} />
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
