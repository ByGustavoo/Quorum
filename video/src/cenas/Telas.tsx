import { ChevronDown, ChevronUp, DatabaseBackup, FileChartColumn, LayoutDashboard, SquareTerminal } from 'lucide-react';
import { Easing } from 'remotion';
import { curvaEntradaSaida, entradaItem, misturar, mola, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { Interruptor } from '../componentes/Interface';
import { Rolante } from '../componentes/Rolante';
import { cenas, telas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const grupos = [
  { rotulo: 'Relatórios', icone: FileChartColumn, itens: ['Resumo', 'Exportação', 'Comparação'] },
  { rotulo: 'Consultas SQL', icone: SquareTerminal, itens: ['Todas', 'Histórico', 'Planos de execução'] },
];

const ALTURA_ITEM = 40;

export function Telas() {
  const passo = usePasso();
  const desligar = mola(passo, telas.desligar, 240, 20);
  const religar = mola(passo, telas.religar, 240, 20);
  const ligado = 1 - desligar + religar;
  const apagar = progresso(passo, telas.desligar + 2, 11, Easing.in(Easing.cubic));
  const fechar = progresso(passo, telas.desligar + 8, 15, curvaEntradaSaida);
  const abrir = progresso(passo, telas.religar + 2, 14, curvaEntradaSaida);
  const acender = progresso(passo, telas.religar + 10, 16);
  const visivel = passo < telas.religar ? 1 - apagar : acender;
  const espaco = passo < telas.religar ? 1 - fechar : abrir;
  const realce = passo >= telas.religar + 10 ? 1 - progresso(passo, telas.religar + 26, 34) : 0;
  const oculta = passo >= telas.desligar && passo < telas.religar;

  return (
    <CenaDividida
      duracao={cenas.telas.duracao}
      ladoTexto="direita"
      sobretitulo="CONFIGURAÇÕES › TELAS"
      titulo="Seu menu,"
      tituloDestaque="do seu tamanho."
      subtitulo="Desligue uma tela e ela sai do menu. Nada é apagado, e ela volta quando você a ligar de novo."
      inicioTitulo={telas.titulo}
      inicioCartao={telas.cartao}
      larguraTexto={640}
      sobreposicao={
        <Cursor
          de={{ x: 900, y: 1000 }}
          paradas={[
            { x: 1021, y: 509, clique: telas.desligar },
            { x: 1021, y: 509, clique: telas.religar },
          ]}
          saida={telas.religar + 18}
        />
      }
    >
      <Cartao estilo={{ width: 960, padding: 0, display: 'flex', fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ width: 330, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4, padding: '26px 16px', background: cores.superficie, borderRight: `1.5px solid ${cores.borda}` }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 13, height: 42, padding: '0 12px', borderRadius: 9, fontSize: 16, color: cores.texto }}>
            <LayoutDashboard size={18} color={cores.textoSecundario} /> Dashboard
          </span>
          <span style={{ padding: '14px 12px 8px', fontSize: 14, color: cores.textoSecundario }}>Análise</span>
          {grupos.map(({ rotulo, icone: Icone, itens }) => (
            <div key={rotulo} style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 13, height: 42, padding: '0 12px', borderRadius: 9, fontSize: 16, color: cores.texto }}>
                <Icone size={18} color={cores.textoSecundario} /> {rotulo}
                <ChevronUp size={16} style={{ marginLeft: 'auto', color: cores.textoSecundario }} />
              </span>
              <div style={{ marginLeft: 21, paddingLeft: 14, borderLeft: `1.5px solid ${cores.borda}`, display: 'flex', flexDirection: 'column' }}>
                {itens.map((item) => {
                  const alvo = item === 'Comparação';
                  return (
                    <span key={item} style={{ display: 'flex', height: ALTURA_ITEM * (alvo ? espaco : 1), overflow: alvo ? 'hidden' : undefined }}>
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flex: 1,
                          height: ALTURA_ITEM,
                          padding: '0 12px',
                          borderRadius: 8,
                          fontSize: 15,
                          color: alvo && realce > 0 ? cores.destaqueForte : cores.textoSecundario,
                          background: alvo && realce > 0 ? `rgba(91, 156, 255, ${0.14 * realce})` : 'transparent',
                          opacity: alvo ? visivel : 1,
                          transform: alvo && visivel < 1 ? `translateX(${misturar(-22, 0, visivel)}px)` : undefined,
                          filter: alvo && visivel < 1 ? `blur(${(1 - visivel) * 4}px)` : undefined,
                        }}
                      >
                        {item}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
          <span style={{ padding: '14px 12px 8px', fontSize: 14, color: cores.textoSecundario }}>Gerenciamento</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 13, height: 42, padding: '0 12px', fontSize: 16, color: cores.texto }}>
            <DatabaseBackup size={18} color={cores.textoSecundario} /> Backup
            <ChevronDown size={16} style={{ marginLeft: 'auto', color: cores.textoSecundario }} />
          </span>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '28px 32px' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 600, color: cores.texto }}>Telas</span>
            <span style={{ fontSize: 15, lineHeight: 1.4, color: cores.textoSecundario }}>Desligue uma tela para tirá-la do menu. Nada é apagado, e ela volta quando você a ligar de novo.</span>
          </span>
          {grupos.map(({ rotulo, itens }, indiceGrupo) => (
            <div key={rotulo} style={{ display: 'flex', flexDirection: 'column', gap: 4, ...entradaItem(passo, 18 + indiceGrupo * 6) }}>
              <span style={{ fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', color: cores.textoSecundario, paddingBottom: 6 }}>{rotulo}</span>
              {itens.map((item) => {
                const alvo = item === 'Comparação';
                return (
                  <span key={item} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44, padding: '0 14px', borderRadius: 10, background: alvo && oculta ? cores.superficieSuave : 'transparent', fontSize: 16, color: alvo && oculta ? cores.textoSecundario : cores.texto }}>
                    {item}
                    <Interruptor ligado={alvo ? Math.min(Math.max(ligado, 0), 1) : 1} />
                  </span>
                );
              })}
            </div>
          ))}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '14px 16px', borderRadius: 12, border: `1.5px solid ${cores.borda}`, background: cores.superficieSuave }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>
              <Rolante itens={['Todas as telas no menu', '1 tela oculta', 'Todas as telas no menu ']} trocas={[telas.desligar + 2, telas.religar + 2]} />
            </span>
            <span style={{ fontSize: 14, color: cores.textoSecundario }}>
              <Rolante
                itens={['Dashboard e Configurações ficam sempre no menu.', 'Relatórios › Comparação está fora do menu. Nada foi apagado.', 'Dashboard e Configurações ficam sempre no menu. ']}
                trocas={[telas.desligar + 4, telas.religar + 4]}
              />
            </span>
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
