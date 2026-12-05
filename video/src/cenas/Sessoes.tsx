import { Lock, Unlock } from 'lucide-react';
import { contar, curvaEntradaSaida, entradaItem, mola, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Numero, Selo, Sql } from '../componentes/Interface';
import type { Tom } from '../componentes/Interface';
import { cenas, sessoes } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const estados = [
  { rotulo: 'ativas', valor: 2, cor: cores.sucesso },
  { rotulo: 'esperando', valor: 3, cor: cores.erro },
  { rotulo: 'ociosas em transação', valor: 2, cor: cores.aviso },
  { rotulo: 'ociosas', valor: 10, cor: cores.bordaControle },
];

const TOTAL_CLIENTES = estados.reduce((soma, estado) => soma + estado.valor, 0);

const SQL_BLOQUEIO = 'UPDATE pedidos SET status = $1, atualizado_em = now() WHERE id = $2';

const cadeia: { pid: string; papel: string; aplicacao: string; estado: string; tom: Tom; segura?: string; tempo: string; legenda: string; nivel: number; espera?: string }[] = [
  { pid: '17232', papel: 'loja_app', aplicacao: 'loja-admin', estado: 'Ociosa em transação', tom: 'aviso', segura: 'Segura 3 sessões', tempo: '11 min 31 s', legenda: 'parada', nivel: 0 },
  { pid: '48437', papel: 'fila_pedidos', aplicacao: 'fila-pedidos', estado: 'Esperando', tom: 'erro', segura: 'Segura 2 sessões', tempo: '34 s', legenda: 'na espera', nivel: 1, espera: 'Espera ShareLock em xid 48211600, que a 17232 segura' },
  { pid: '29159', papel: 'loja_app', aplicacao: 'loja-api', estado: 'Esperando', tom: 'erro', tempo: '17 s', legenda: 'na espera', nivel: 2, espera: 'Espera ExclusiveLock em pedidos na linha (48120,77), que a 48437 segura' },
  { pid: '54878', papel: 'fila_pedidos', aplicacao: 'fila-pedidos', estado: 'Esperando', tom: 'erro', tempo: 'menos de 1 s', legenda: 'na espera', nivel: 2, espera: 'Espera ExclusiveLock em pedidos na linha (48120,77), que a 48437 segura' },
];

function Tempo({ texto }: { texto: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4, fontSize: 16, fontWeight: 600, color: cores.texto, whiteSpace: 'nowrap' }}>
      {texto.split(' ').map((parte, indice) => (
        <span key={indice} style={/^[\d.,]+$/.test(parte) ? { fontFamily: fontes.numero, marginLeft: indice > 0 ? 3 : 0 } : { fontFamily: fontes.interface, fontWeight: 500 }}>
          {parte}
        </span>
      ))}
    </span>
  );
}

export function Sessoes() {
  const passo = usePasso();
  const total = contar(passo, sessoes.contagem, sessoes.duracaoContagem, TOTAL_CLIENTES);
  const alerta = progresso(passo, sessoes.alerta, 14);
  const pulso = passo > sessoes.alerta ? 0.5 + 0.5 * Math.sin((passo - sessoes.alerta) / 5) : 0;

  return (
    <CenaDividida
      duracao={cenas.sessoes.duracao}
      ladoTexto="esquerda"
      sobretitulo="USUÁRIOS E PERMISSÕES › SESSÕES"
      titulo="Descubra quem"
      tituloDestaque="trava o banco."
      subtitulo="As conexões de agora e as cadeias de bloqueio, com a sessão do topo que segura todas as de baixo."
      inicioTitulo={sessoes.titulo}
      inicioCartao={sessoes.cartao}
      larguraTexto={560}
    >
      <Cartao estilo={{ width: 1010, marginLeft: 'auto', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 16, color: cores.textoSecundario }}>Conexões agora</span>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
            <Numero tamanho={46}>{Math.round(total)}</Numero>
            <span style={{ fontSize: 16, color: cores.textoSecundario }}>de 100 permitidas pelo max_connections, fora 1 de replicação</span>
          </span>
          <div style={{ position: 'relative', height: 12, borderRadius: 4, background: cores.neutroSuave, overflow: 'hidden' }}>
            {estados.map(({ rotulo, valor, cor }, indice) => {
              const antes = estados.slice(0, indice).reduce((soma, estado) => soma + estado.valor, 0);
              const t = progresso(passo, sessoes.segmentos[indice] ?? 0, indice === estados.length - 1 ? 20 : 12, curvaEntradaSaida);
              if (t <= 0) return null;
              return (
                <span
                  key={rotulo}
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `calc(${(antes / TOTAL_CLIENTES) * 100}% + ${indice * 3}px)`,
                    width: `calc(${(valor / TOTAL_CLIENTES) * 100 * t}% - ${t * 3}px)`,
                    borderRadius: 3,
                    background: cor,
                    boxShadow: t < 1 ? `4px 0 12px ${cor}` : undefined,
                  }}
                />
              );
            })}
          </div>
          <span style={{ display: 'flex', gap: 22, fontSize: 15, color: cores.textoSecundario }}>
            {estados.map(({ rotulo, valor, cor }, indice) => (
              <span key={rotulo} style={{ display: 'flex', alignItems: 'center', gap: 8, ...entradaItem(passo, sessoes.segmentos[indice] ?? 0, 8) }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: cor }} />
                <span style={{ fontFamily: fontes.numero, color: cores.texto }}>{valor}</span> {rotulo}
              </span>
            ))}
          </span>
        </div>
        <div style={{ height: 1.5, background: cores.borda }} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 21, fontWeight: 600, color: cores.texto }}>Cadeias de bloqueio</span>
          <span style={{ fontSize: 15, color: cores.textoSecundario }}>3 sessões esperam por uma sessão. Enquanto ela não terminar, nenhuma das de baixo anda.</span>
        </span>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {cadeia.map(({ pid, papel, aplicacao, estado, tom, segura, tempo, legenda, nivel, espera }, indice) => {
            const entrada = mola(passo, sessoes.cadeia[indice] ?? 0, 170, 17);
            const topo = indice === 0;
            return (
              <div key={pid} style={{ position: 'relative', marginLeft: nivel * 34 }}>
                {nivel > 0 ? (
                  <span style={{ position: 'absolute', left: -20, top: -10, width: 16, height: 46, borderLeft: `2px solid ${cores.bordaControle}`, borderBottom: `2px solid ${cores.bordaControle}`, borderBottomLeftRadius: 8, opacity: entrada }} />
                ) : null}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: topo ? cores.erroSuave : cores.superficieSuave,
                    border: `1.5px solid ${topo ? `${cores.erro}${alerta > 0 ? 'aa' : '55'}` : cores.borda}`,
                    boxShadow: topo && alerta > 0 ? `0 0 0 ${5 * pulso}px rgba(255, 123, 107, ${0.18 * alerta})` : undefined,
                    opacity: entrada,
                    transform: `translateX(${misturar(-30, 0, entrada)}px)`,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {topo ? <Lock size={16} color={cores.erro} /> : null}
                    <span style={{ fontFamily: fontes.numero, fontSize: 16, fontWeight: 600, color: cores.texto }}>{pid}</span>
                    <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{papel}</span>
                    <span style={{ fontSize: 13, color: cores.textoTerciario }}>{aplicacao}</span>
                    <Selo tom={tom} tamanho={13} ponto>{estado}</Selo>
                    {segura ? (
                      <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, color: topo ? cores.erro : cores.aviso }}>
                        <span style={{ marginRight: 8 }}>—</span>
                        {segura}
                      </span>
                    ) : null}
                    <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <Tempo texto={tempo} />
                      <span style={{ fontSize: 13, color: cores.textoSecundario }}>{legenda}</span>
                    </span>
                  </span>
                  <Sql texto={SQL_BLOQUEIO} tamanho={14} />
                  {espera ? <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: cores.textoSecundario }}><Unlock size={13} /> {espera}</span> : null}
                </div>
              </div>
            );
          })}
        </div>
        <span style={{ fontSize: 15, color: cores.textoSecundario, ...entradaItem(passo, sessoes.alerta + 4, 8) }}>
          A 17232 (loja_app) segura 3 sessões em 2 níveis. A espera mais longa já dura 34 s.
        </span>
      </Cartao>
    </CenaDividida>
  );
}
