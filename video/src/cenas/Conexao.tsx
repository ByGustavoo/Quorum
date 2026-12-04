import { ChevronUp, Database, Eye, Link2, X } from 'lucide-react';
import { misturar, pressao, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { EstadoDoBotao } from '../componentes/EstadoDoBotao';
import { Botao } from '../componentes/Interface';
import { Notificacao } from '../componentes/Notificacao';
import { cenas, conexao, URL_CONEXAO } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

function Campo({ rotulo, valor, apoio, revelado = 1, mono = true, largura, icone = false, obrigatorio = true }: { rotulo: string; valor: string; apoio?: string; revelado?: number; mono?: boolean; largura?: number; icone?: boolean; obrigatorio?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: largura, flex: largura ? undefined : 1, minWidth: 0 }}>
      <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto }}>
        {rotulo}
        {obrigatorio ? <span style={{ marginLeft: 3, color: cores.erro }}>*</span> : null}
      </span>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 46,
          padding: '0 14px',
          borderRadius: 9,
          background: revelado > 0 && revelado < 1 ? cores.destaqueSuave : cores.superficieSuave,
          border: `1.5px solid ${revelado > 0 && revelado < 1 ? cores.destaque : cores.bordaControle}`,
          fontFamily: mono ? fontes.numero : fontes.interface,
          fontSize: 17,
          color: cores.texto,
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ opacity: revelado, transform: `translateY(${(1 - revelado) * 8}px)` }}>{valor}</span>
        {icone ? <Eye size={18} strokeWidth={2} style={{ marginLeft: 'auto', color: cores.textoSecundario }} /> : null}
      </div>
      {apoio ? <span style={{ fontSize: 15, color: cores.textoTerciario }}>{apoio}</span> : null}
    </div>
  );
}

export function Conexao() {
  const passo = usePasso();
  const colada = passo >= conexao.colar;
  const realce = colada ? 1 - progresso(passo, conexao.colar + 4, 16) : 0;
  const entradaUrl = progresso(passo, conexao.colar, 8);
  const abrirUrl = progresso(passo, conexao.abrirUrl, 12);
  const campo = (indice: number) => progresso(passo, conexao.campos[indice] ?? 0, 10);

  return (
    <CenaDividida
      duracao={cenas.conexao.duracao}
      ladoTexto="direita"
      sobretitulo="CONEXÃO"
      titulo="Cole a URL."
      tituloDestaque="O resto se ajeita."
      subtitulo="Host, porta, banco e usuário saem da URL do seu PostgreSQL. A senha nunca fica salva no navegador."
      inicioTitulo={conexao.titulo}
      inicioCartao={conexao.cartao}
      larguraTexto={620}
      sobreposicao={
        <>
          <Cursor de={{ x: 900, y: 1010 }} paradas={[{ x: 885, y: 838, clique: conexao.clique }]} saida={conexao.clique + 14} />
          <Notificacao titulo="Conectado: Loja — produção" inicio={conexao.notificacao} saida={cenas.conexao.duracao} posicao={{ left: 130, right: undefined, bottom: 40 }} />
        </>
      }
    >
      <Cartao estilo={{ width: 860, padding: 0, fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '28px 32px 0' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 27, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>Nova conexão</span>
            <span style={{ fontSize: 17, color: cores.textoSecundario }}>Informe os dados de acesso do seu PostgreSQL ou cole a URL de conexão para preencher os campos.</span>
          </div>
          <X size={22} color={cores.textoSecundario} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '22px 32px 26px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 500, color: cores.destaque }}>
            <Link2 size={18} strokeWidth={2.2} /> Preencher com uma URL de conexão <ChevronUp size={18} strokeWidth={2.2} style={{ transform: `rotate(${(1 - abrirUrl) * 180}deg)` }} />
          </span>
          <div style={{ height: 58 * abrirUrl, overflow: 'hidden', opacity: abrirUrl, marginTop: -6 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: 50,
                padding: '0 16px',
                borderRadius: 10,
                background: cores.superficieSuave,
                border: `1.5px solid ${passo >= conexao.abrirUrl + 8 && passo < (conexao.campos[3] ?? 0) + 10 ? cores.destaque : cores.bordaControle}`,
                boxShadow: passo >= conexao.abrirUrl + 8 && passo < (conexao.campos[3] ?? 0) + 10 ? '0 0 0 4px rgba(91, 156, 255, 0.22)' : undefined,
                fontFamily: fontes.numero,
                fontSize: 18,
                color: colada ? cores.texto : cores.textoTerciario,
              }}
            >
              {colada ? (
                <span style={{ padding: '2px 3px', margin: '0 -3px', borderRadius: 4, background: `rgba(91, 156, 255, ${0.35 * realce})`, opacity: entradaUrl, transform: `translateX(${misturar(-6, 0, entradaUrl)}px)` }}>{URL_CONEXAO}</span>
              ) : (
                'postgres://usuario@servidor:5432/banco'
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto }}>Tipo de banco</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 14px', borderRadius: 9, background: cores.superficieSuave, fontSize: 17, color: cores.texto }}>
                <Database size={18} color={cores.destaque} /> PostgreSQL
                <span style={{ marginLeft: 'auto', fontSize: 14, color: cores.textoTerciario }}>Único disponível nesta versão</span>
              </div>
            </div>
            <Campo rotulo="Nome da conexão" valor="Loja — produção" mono={false} obrigatorio={false} />
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Campo rotulo="Host" valor="db.empresa.com" revelado={campo(0)} apoio="Um domínio ou um IP." />
            <Campo rotulo="Porta" valor="5432" revelado={campo(1)} largura={130} />
            <Campo rotulo="Banco de dados" valor="loja" revelado={campo(2)} />
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <Campo rotulo="Usuário" valor="postgres" revelado={campo(3)} />
            <Campo rotulo="Senha" valor="••••••••••" apoio="Não fica salva no navegador." icone />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '18px 32px', borderTop: `1.5px solid ${cores.borda}` }}>
          <Botao variante="fantasma" tamanho={18}>Cancelar</Botao>
          <span style={{ marginLeft: 'auto' }} />
          <Botao tamanho={18}>Testar conexão</Botao>
          <Botao variante="primario" tamanho={18} escala={pressao(passo, conexao.clique)} estilo={{ minWidth: 150 }}>
            <EstadoDoBotao clique={conexao.clique} sucesso={conexao.sucesso}>Conectar</EstadoDoBotao>
          </Botao>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
