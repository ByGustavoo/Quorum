import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Bell, ChevronDown, DatabaseBackup, FileChartColumn, LayoutDashboard, PanelLeftClose, Plus, ScrollText, Settings, SlidersHorizontal, SquareTerminal, Sun, Table2, UserCog, Users } from 'lucide-react';
import { cores, fontes } from '../tema';
import { MarcaQuorum } from './MarcaQuorum';

interface ItemMenu {
  rotulo: string;
  icone: LucideIcon;
  filhos?: boolean;
}

const secoes: { titulo?: string; itens: ItemMenu[] }[] = [
  { itens: [{ rotulo: 'Dashboard', icone: LayoutDashboard }] },
  { titulo: 'Análise', itens: [{ rotulo: 'Relatórios', icone: FileChartColumn, filhos: true }, { rotulo: 'Consultas SQL', icone: SquareTerminal, filhos: true }] },
  {
    titulo: 'Gerenciamento',
    itens: [
      { rotulo: 'Backup', icone: DatabaseBackup, filhos: true },
      { rotulo: 'Objetos do banco', icone: Table2, filhos: true },
      { rotulo: 'Usuários e permissões', icone: Users, filhos: true },
    ],
  },
  { titulo: 'Administração', itens: [{ rotulo: 'Usuários', icone: UserCog }, { rotulo: 'Auditoria', icone: ScrollText }] },
];

export const LARGURA_MENU = 300;
export const ALTURA_CABECALHO = 72;

interface JanelaAppProps {
  ativo: string;
  revelarMenu?: (indice: number) => number;
  sino?: ReactNode;
  sobreposicao?: ReactNode;
  estiloConteudo?: CSSProperties;
  children: ReactNode;
}

export function JanelaApp({ ativo, revelarMenu = () => 1, sino, sobreposicao, estiloConteudo, children }: JanelaAppProps) {
  let contador = 0;
  return (
    <div
      style={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: `${LARGURA_MENU}px minmax(0, 1fr)`,
        gridTemplateRows: `${ALTURA_CABECALHO}px minmax(0, 1fr)`,
        width: '100%',
        height: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        background: cores.superficie,
        border: `1.5px solid ${cores.bordaForte}`,
        boxShadow: '0 60px 120px -40px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.03) inset',
        fontFamily: fontes.interface,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px' }}>
        <MarcaQuorum tamanho={34} />
        <span style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: cores.texto, letterSpacing: '-0.01em' }}>Quorum</span>
          <span style={{ fontFamily: fontes.titulo, fontSize: 13.5, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>Gestão de Bancos de Dados</span>
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 26, padding: '0 34px', color: cores.textoSecundario }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 38, padding: '0 14px', borderRadius: 9, border: `1.5px solid ${cores.bordaForte}`, background: cores.fundo, fontSize: 15, fontWeight: 550, color: cores.texto }}>
          <Plus size={17} /> Nova conexão
        </span>
        {sino ?? <Bell size={20} />}
        <SlidersHorizontal size={20} />
        <Sun size={20} />
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 34, height: 34, borderRadius: '50%', background: cores.destaqueSuave, border: `1.5px solid ${cores.destaque}`, color: cores.destaque, fontSize: 14, fontWeight: 600 }}>C</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '6px 14px 16px' }}>
        {secoes.map((secao, indiceSecao) => (
          <div key={indiceSecao} style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: secao.titulo ? 16 : 0 }}>
            {secao.titulo ? <span style={{ padding: '0 12px 8px', fontSize: 14, color: cores.textoSecundario }}>{secao.titulo}</span> : null}
            {secao.itens.map(({ rotulo, icone: Icone, filhos }) => {
              const t = revelarMenu(contador);
              contador += 1;
              const selecionado = rotulo === ativo;
              return (
                <span
                  key={rotulo}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 13,
                    height: 42,
                    padding: '0 12px',
                    borderRadius: 9,
                    fontSize: 16,
                    fontWeight: selecionado ? 550 : 450,
                    color: selecionado ? cores.destaque : cores.texto,
                    background: selecionado ? cores.destaqueSuave : 'transparent',
                    opacity: t,
                    transform: t >= 1 ? undefined : `translateX(${(1 - t) * -16}px)`,
                  }}
                >
                  <Icone size={18} strokeWidth={2} color={selecionado ? cores.destaque : cores.textoSecundario} />
                  {rotulo}
                  {filhos ? <ChevronDown size={16} style={{ marginLeft: 'auto', color: cores.textoSecundario }} /> : null}
                </span>
              );
            })}
          </div>
        ))}
        <span style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6, borderTop: `1.5px solid ${cores.borda}`, paddingTop: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 13, height: 40, padding: '0 12px', fontSize: 16, color: cores.texto }}>
            <Settings size={18} color={cores.textoSecundario} /> Configurações
          </span>
          <span style={{ display: 'flex', padding: '6px 12px', color: cores.textoSecundario }}>
            <PanelLeftClose size={18} />
          </span>
        </span>
      </div>
      <div
        style={{
          minWidth: 0,
          padding: '30px 44px',
          overflow: 'hidden',
          background: cores.fundo,
          borderTop: `1.5px solid ${cores.borda}`,
          borderLeft: `1.5px solid ${cores.borda}`,
          borderTopLeftRadius: 18,
          ...estiloConteudo,
        }}
      >
        {children}
      </div>
      {sobreposicao}
    </div>
  );
}
