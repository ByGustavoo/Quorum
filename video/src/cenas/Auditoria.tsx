import { AppWindow, CalendarClock, ChevronDown, ChevronRight, DatabaseBackup, LogIn, RefreshCw, Search, UserCog } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { mola, misturar, pressao, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Botao } from '../componentes/Interface';
import { Rolante } from '../componentes/Rolante';
import { auditoria, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

interface Evento {
  hora: string;
  icone: LucideIcon;
  titulo: string;
  modulo: string;
}

const NOVO: Evento = { hora: '22:13', icone: AppWindow, titulo: 'Abriu Administração › Auditoria', modulo: 'Administração' };

const eventos: Evento[] = [
  { hora: '22:12', icone: UserCog, titulo: 'Mudou as permissões de Renan Quaresma Vilhena', modulo: 'Administração' },
  { hora: '22:11', icone: CalendarClock, titulo: 'Editou o agendamento Fechamento do mês', modulo: 'Backup' },
  { hora: '22:10', icone: DatabaseBackup, titulo: 'Iniciou o backup Auditoria toda madrugada', modulo: 'Backup' },
  { hora: '22:08', icone: AppWindow, titulo: 'Abriu Usuários e permissões › Permissões', modulo: 'Usuários e permissões' },
  { hora: '22:06', icone: AppWindow, titulo: 'Abriu Consultas SQL › Planos de execução', modulo: 'Consultas SQL' },
  { hora: '22:04', icone: LogIn, titulo: 'Entrou no Quorum', modulo: 'Acesso' },
];

const ALTURA_EVENTO = 76;

function LinhaEvento({ evento, estilo }: { evento: Evento; estilo?: React.CSSProperties }) {
  const { hora, icone: Icone, titulo, modulo } = evento;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: ALTURA_EVENTO, padding: '0 4px', borderBottom: `1.5px solid ${cores.borda}`, boxSizing: 'border-box', ...estilo }}>
      <span style={{ width: 54, fontFamily: fontes.numero, fontSize: 15, color: cores.textoSecundario }}>{hora}</span>
      <span style={{ display: 'flex', padding: 7, borderRadius: '50%', background: cores.neutroSuave, color: cores.textoSecundario }}>
        <Icone size={16} />
      </span>
      <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
        <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto, whiteSpace: 'nowrap' }}>{titulo}</span>
        <span style={{ fontSize: 14, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>
          Conta de demonstração <span style={{ fontFamily: fontes.numero }}>(demo@quorum.local)</span> em {modulo}
        </span>
      </span>
      <ChevronRight size={18} color={cores.textoSecundario} />
    </div>
  );
}

export function Auditoria() {
  const passo = usePasso();
  const novo = mola(passo, auditoria.novo, 150, 18);

  return (
    <CenaDividida
      duracao={cenas.auditoria.duracao}
      ladoTexto="direita"
      sobretitulo="ADMINISTRAÇÃO › AUDITORIA"
      titulo="Um registro"
      tituloDestaque="que não se apaga."
      subtitulo="O que cada conta acessou e fez no Quorum, registrado pelo servidor. Nada pode ser editado ou apagado."
      inicioTitulo={auditoria.titulo}
      inicioCartao={auditoria.cartao}
      larguraTexto={600}
    >
      <Cartao estilo={{ width: 960, padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 14, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, height: 44, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${cores.bordaControle}`, fontSize: 16, color: cores.textoTerciario }}>
            <Search size={18} /> Evento, conta, tela ou registro
          </span>
          <Botao icone={RefreshCw} tamanho={16} escala={pressao(passo, auditoria.novo - 2)}>Atualizar</Botao>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['Qualquer usuário', 'Qualquer ação', 'Qualquer módulo', 'Qualquer resultado'].map((filtro) => (
            <span key={filtro} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 40, padding: '0 12px', borderRadius: 9, border: `1.5px solid ${cores.bordaControle}`, fontSize: 14, color: cores.texto }}>
              {filtro} <ChevronDown size={15} color={cores.textoSecundario} />
            </span>
          ))}
        </div>
        <span style={{ fontSize: 15, color: cores.textoSecundario }}>
          <Rolante itens={['2.116 eventos registrados', '2.117 eventos registrados']} trocas={[auditoria.novo]} />
        </span>
        <span style={{ fontSize: 15, fontWeight: 600, color: cores.texto }}>Hoje, 3 de dezembro</span>
        <div style={{ position: 'relative', height: ALTURA_EVENTO * eventos.length, overflow: 'hidden' }}>
          <div style={{ transform: `translateY(${misturar(-ALTURA_EVENTO, 0, novo)}px)` }}>
            <LinhaEvento evento={NOVO} estilo={{ opacity: novo, background: `rgba(91, 156, 255, ${0.07 * novo})` }} />
            {eventos.map((evento, indice) => {
              const entrada = mola(passo, auditoria.eventos[indice] ?? 0, 170, 17);
              return <LinhaEvento key={evento.titulo} evento={evento} estilo={{ opacity: entrada, transform: `translateX(${misturar(30, 0, entrada)}px)` }} />;
            })}
          </div>
        </div>
      </Cartao>
    </CenaDividida>
  );
}
