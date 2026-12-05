import { ArrowLeft, ArrowRight, Check, ChevronDown, Table2, User, X } from 'lucide-react';
import { entradaItem, mola, pressao, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { EstadoDoBotao } from '../componentes/EstadoDoBotao';
import { Botao, Segmentado, Sql } from '../componentes/Interface';
import { Notificacao } from '../componentes/Notificacao';
import { cenas, permissoes } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const PRIVILEGIOS = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN'];
const COMANDO = 'GRANT SELECT ON TABLE public.pedidos TO relatorio_bi;';

function CampoSelecao({ rotulo, icone: Icone, valor }: { rotulo: string; icone: typeof User; valor: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
      <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>{rotulo}</span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 14px', borderRadius: 9, background: cores.superficieSuave, border: `1.5px solid ${cores.bordaControle}` }}>
        <Icone size={17} color={cores.textoSecundario} />
        <span style={{ fontFamily: fontes.numero, fontSize: 16, color: cores.texto }}>{valor}</span>
        <ChevronDown size={17} color={cores.textoSecundario} style={{ marginLeft: 'auto' }} />
      </span>
    </div>
  );
}

export function Permissoes() {
  const passo = usePasso();
  const marcado = mola(passo, permissoes.privilegio, 260, 14);
  const revisao = progresso(passo, permissoes.revisao, 14);
  const enviando = passo >= permissoes.confirmar + 2;

  return (
    <CenaDividida
      duracao={cenas.permissoes.duracao}
      ladoTexto="direita"
      sobretitulo="USUÁRIOS E PERMISSÕES › PERMISSÕES"
      titulo="Revise o GRANT"
      tituloDestaque="antes de rodar."
      subtitulo="Escolha o papel, o objeto e o privilégio. O Quorum mostra o comando antes de rodar e deixa desfazer depois."
      inicioTitulo={permissoes.titulo}
      inicioCartao={permissoes.cartao}
      larguraTexto={600}
      sobreposicao={
        <>
          <Cursor
            de={{ x: 760, y: 1010 }}
            paradas={[
              { x: 206, y: 596, clique: permissoes.privilegio },
              { x: 884, y: 796, clique: permissoes.revisar },
              { x: 884, y: 796, clique: permissoes.confirmar },
            ]}
            saida={permissoes.confirmar + 16}
          />
          <Notificacao titulo="Privilégio concedido: relatorio_bi" acao="Desfazer" inicio={permissoes.notificacao} saida={cenas.permissoes.duracao} posicao={{ left: 130, right: undefined, bottom: 40, width: 560 }} />
        </>
      }
    >
      <Cartao estilo={{ width: 860, padding: 0, fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '28px 32px 0' }}>
          <div style={{ display: 'grid' }}>
            {[
              { titulo: 'Conceder ou revogar acesso', descricao: 'GRANT ou REVOKE num objeto ou em todos de um esquema.', visivel: 1 - revisao },
              { titulo: 'Revisar a alteração', descricao: 'Confira os comandos e o que muda antes de executar.', visivel: revisao },
            ].map(({ titulo, descricao, visivel }) => (
              <div key={titulo} style={{ gridArea: '1 / 1', display: 'flex', flexDirection: 'column', gap: 6, opacity: visivel }}>
                <span style={{ fontSize: 27, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>{titulo}</span>
                <span style={{ fontSize: 17, color: cores.textoSecundario }}>{descricao}</span>
              </div>
            ))}
          </div>
          <X size={22} color={cores.textoSecundario} />
        </div>
        <div style={{ position: 'relative', height: 420, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 20, padding: '24px 32px', opacity: 1 - revisao, transform: `translateX(${-80 * revisao}px)` }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>O que fazer</span>
              <Segmentado opcoes={['Conceder', 'Revogar']} ativo={0} tamanho={16} estilo={{ alignSelf: 'flex-start' }} />
            </div>
            <div style={{ display: 'flex', gap: 20, ...entradaItem(passo, permissoes.campos[0] ?? 0, 8) }}>
              <CampoSelecao rotulo="Para quem" icone={User} valor="relatorio_bi" />
              <CampoSelecao rotulo="Objeto" icone={Table2} valor="public.pedidos" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, ...entradaItem(passo, permissoes.campos[1] ?? 0, 8) }}>
              <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>Privilégios</span>
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {PRIVILEGIOS.map((privilegio, indice) => {
                  const ativo = indice === 0 ? marcado : 0;
                  return (
                    <span
                      key={privilegio}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 14px',
                        borderRadius: 9,
                        border: `1.5px solid ${ativo > 0.5 ? cores.destaque : cores.bordaForte}`,
                        background: ativo > 0.5 ? cores.destaqueSuave : 'transparent',
                        fontFamily: fontes.numero,
                        fontSize: 15,
                        color: ativo > 0.5 ? cores.destaque : cores.textoSecundario,
                        transform: `scale(${indice === 0 ? pressao(passo, permissoes.privilegio) : 1})`,
                      }}
                    >
                      {indice === 0 ? <Check size={15} strokeWidth={2.8} style={{ transform: `scale(${ativo})`, width: 15 * ativo }} /> : null}
                      {privilegio}
                    </span>
                  );
                })}
              </span>
            </div>
          </div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 32px', opacity: revisao, transform: `translateX(${80 * (1 - revisao)}px)` }}>
            <span style={{ fontSize: 19, fontWeight: 600, color: cores.texto }}>O que muda</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 12, background: cores.sucessoSuave, border: `1.5px solid ${cores.sucesso}44`, fontSize: 17, color: cores.texto }}>
              <Check size={19} color={cores.sucesso} strokeWidth={2.6} /> relatorio_bi passa a ter SELECT em public.pedidos.
            </span>
            <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto, marginTop: 6 }}>Comando</span>
            <div style={{ padding: '16px 18px', borderRadius: 10, background: cores.fundo, border: `1.5px solid ${cores.borda}` }}>
              <Sql texto={COMANDO} tamanho={18} cortarEm={Math.round(COMANDO.length * progresso(passo, permissoes.comando, 20, (t) => t))} />
            </div>
            <span style={{ fontSize: 15, color: cores.textoSecundario }}>A alteração fica registrada em Alterações, com quem fez e quando.</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 32px', borderTop: `1.5px solid ${cores.borda}` }}>
          <span style={{ marginLeft: 'auto' }} />
          <Botao icone={revisao > 0.5 ? ArrowLeft : undefined} tamanho={18}>{revisao > 0.5 ? 'Voltar' : 'Cancelar'}</Botao>
          <Botao
            variante="primario"
            tamanho={18}
            iconeDireita={revisao > 0.5 || enviando ? undefined : ArrowRight}
            escala={pressao(passo, permissoes.revisar) * pressao(passo, permissoes.confirmar)}
            estilo={{ minWidth: 150 }}
          >
            {revisao > 0.5 ? (
              <EstadoDoBotao clique={permissoes.confirmar} sucesso={permissoes.sucesso}>
                Conceder
              </EstadoDoBotao>
            ) : (
              'Revisar'
            )}
          </Botao>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
