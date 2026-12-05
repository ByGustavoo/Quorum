import { Crown, User, Users } from 'lucide-react';
import { entradaItem, mola, misturar, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Botao, CabecalhoCartao, Segmentado } from '../componentes/Interface';
import { cenas, papeis } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

interface Membro {
  nome: string;
  sessoes?: number;
  superusuario?: boolean;
  semHeranca?: boolean;
  estaConexao?: boolean;
}

const grupos: { nome: string; resumo: string; icone: typeof Users; membros: Membro[] }[] = [
  {
    nome: 'leitura',
    resumo: '4 membros, 1 com sessão',
    icone: Users,
    membros: [{ nome: 'loja_analise', sessoes: 2 }, { nome: 'exportacao_temp' }, { nome: 'integracao_erp' }, { nome: 'relatorio_bi' }],
  },
  { nome: 'loja_admin', resumo: '1 membro, 1 com sessão', icone: Users, membros: [{ nome: 'suporte_dba', sessoes: 1, semHeranca: true }] },
  { nome: 'loja_auditoria', resumo: '1 membro, 1 com sessão', icone: Users, membros: [{ nome: 'auditoria_app', sessoes: 1 }] },
  { nome: 'Sem membros', resumo: '1 grupo vazio', icone: Users, membros: [{ nome: 'relatorios_antigos' }] },
  {
    nome: 'Sem grupo',
    resumo: '5 usuários, 4 com sessão',
    icone: User,
    membros: [
      { nome: 'postgres', sessoes: 1, superusuario: true, estaConexao: true },
      { nome: 'fila_pedidos', sessoes: 4 },
      { nome: 'loja_app', sessoes: 8 },
      { nome: 'replicador', sessoes: 1 },
      { nome: 'migracao', superusuario: true },
    ],
  },
];

const contadores = [
  { valor: '4', rotulo: 'Grupos', cor: cores.texto },
  { valor: '11', rotulo: 'Usuários', cor: cores.texto },
  { valor: '7', rotulo: 'Com sessão aberta, 18 sessões no total', cor: cores.sucesso },
  { valor: '2', rotulo: 'Superusuários', cor: cores.erro },
];

function iniciais(nome: string): string {
  const partes = nome.split('_');
  return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? partes[0]?.[1] ?? '')).toUpperCase();
}

export function Papeis() {
  const passo = usePasso();
  const pulso = 0.5 + 0.5 * Math.sin((passo - papeis.sessoes) / 6);

  return (
    <CenaDividida
      duracao={cenas.papeis.duracao}
      ladoTexto="direita"
      sobretitulo="USUÁRIOS E PERMISSÕES › PAPÉIS"
      titulo="Quem pertence"
      tituloDestaque="a quem."
      subtitulo="Grupos, membros e sessões abertas num mapa só, com as senhas vencidas e os superusuários à vista."
      inicioTitulo={papeis.titulo}
      inicioCartao={papeis.cartao}
      larguraTexto={620}
    >
      <Cartao estilo={{ width: 940, padding: '30px 32px', display: 'flex', flexDirection: 'column', gap: 18, fontFamily: fontes.interface }}>
        <CabecalhoCartao
          titulo="Quem pertence a quem"
          descricao="Os membros de cada grupo, os usuários fora de grupo e quem tem sessão aberta agora"
          tamanho={22}
          descricaoLarga
          acao={<Segmentado opcoes={['Todos', 'Com sessão aberta']} ativo={0} tamanho={15} />}
        />
        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
          {contadores.map(({ valor, rotulo, cor }, indice) => (
            <span key={rotulo} style={{ display: 'flex', alignItems: 'baseline', gap: 8, ...entradaItem(passo, papeis.contadores[indice] ?? 0, 8) }}>
              <span style={{ fontFamily: fontes.numero, fontSize: 20, fontWeight: 600, color: cor }}>{valor}</span>
              <span style={{ fontSize: 15, color: cores.textoSecundario }}>{rotulo}</span>
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
          {grupos.map(({ nome, resumo, icone: Icone, membros }, indiceGrupo) => {
            const entrada = mola(passo, papeis.grupos[indiceGrupo] ?? 0, 160, 17);
            return (
              <div
                key={nome}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '16px 20px',
                  borderTop: indiceGrupo === 0 ? 'none' : `1.5px solid ${cores.borda}`,
                  background: nome === 'Sem grupo' || nome === 'Sem membros' ? cores.superficieSuave : 'transparent',
                  opacity: entrada,
                  transform: `translateY(${misturar(16, 0, entrada)}px)`,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 12, width: 230, flexShrink: 0 }}>
                  <span style={{ display: 'flex', padding: 8, borderRadius: 9, background: cores.destaqueSuave, color: cores.destaque }}>
                    <Icone size={17} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontFamily: nome === 'Sem grupo' || nome === 'Sem membros' ? fontes.interface : fontes.numero, fontSize: 16, fontWeight: 600, color: cores.texto }}>{nome}</span>
                    <span style={{ fontSize: 13, color: cores.textoSecundario }}>{resumo}</span>
                  </span>
                </span>
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {membros.map(({ nome: membro, sessoes, superusuario, semHeranca, estaConexao }, indiceMembro) => {
                    const t = mola(passo, (papeis.grupos[indiceGrupo] ?? 0) + 4 + indiceMembro * papeis.intervaloMembros, 220, 15);
                    return (
                      <span
                        key={membro}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '5px 10px 5px 5px',
                          borderRadius: 999,
                          border: `1.5px solid ${estaConexao ? cores.destaque : cores.borda}`,
                          background: cores.superficie,
                          opacity: t,
                          transform: `scale(${misturar(0.7, 1, t)})`,
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: '50%', background: cores.neutroSuave, fontSize: 11, fontWeight: 600, color: cores.textoSecundario }}>{iniciais(membro)}</span>
                        <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{membro}</span>
                        {superusuario ? <Crown size={14} color={cores.erro} /> : null}
                        {semHeranca ? <span style={{ fontSize: 12, color: cores.textoSecundario, padding: '1px 6px', borderRadius: 5, background: cores.neutroSuave }}>sem herança</span> : null}
                        {sessoes ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: cores.sucesso }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: cores.sucesso, boxShadow: passo > papeis.sessoes ? `0 0 0 ${3 * pulso}px rgba(74, 222, 128, ${0.35 * pulso})` : undefined }} />
                            {sessoes} {sessoes === 1 ? 'sessão' : 'sessões'}
                          </span>
                        ) : null}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
        <span style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Botao variante="primario" icone={Users} tamanho={16}>Novo papel</Botao>
        </span>
      </Cartao>
    </CenaDividida>
  );
}
