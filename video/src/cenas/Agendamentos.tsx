import { AlarmClock, CircleCheck, CirclePause, Copy, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import { entradaItem, mola, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { Botao, Interruptor, Selo } from '../componentes/Interface';
import { Rolante } from '../componentes/Rolante';
import { agendamentos, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const linhas = [
  { nome: 'Pedidos a cada 6 horas', regra: 'A cada 6 horas, a partir das 00:30', banco: 'loja_hml', proximo: '04 de Dez, 00:30', ultimo: 'há 3h', desfecho: 'Concluído', status: 'ATIVO' },
  { nome: 'Banco inteiro todo dia', regra: 'Todo dia às 02:00', banco: 'loja', proximo: '04 de Dez, 02:00', ultimo: 'há 20h', desfecho: 'Concluído', status: 'ATIVO' },
  { nome: 'Auditoria toda madrugada', regra: 'Todo dia às 04:00', banco: 'loja', proximo: '04 de Dez, 04:00', ultimo: 'Nenhum ainda', desfecho: '', status: 'ATRASADO' },
  { nome: 'Estrutura semanal', regra: 'Todo domingo às 03:00', banco: 'loja', proximo: '06 de Dez, 03:00', ultimo: 'há 4 dias', desfecho: 'Falhou', status: 'ATIVO' },
  { nome: 'Fechamento do mês', regra: 'Todo dia 1 às 01:30', banco: 'loja', proximo: '—', ultimo: 'Nenhum ainda', desfecho: '', status: 'INATIVO' },
] as const;

const COLUNAS = '1.55fr 0.55fr 1.2fr 0.85fr 0.85fr 56px 124px';

export function Agendamentos() {
  const passo = usePasso();
  const ligado = mola(passo, agendamentos.clique, 220, 18);
  const ativou = passo >= agendamentos.clique;

  return (
    <CenaDividida
      duracao={cenas.agendamentos.duracao}
      ladoTexto="direita"
      sobretitulo="BACKUP › AGENDAMENTOS"
      titulo="Na hora certa,"
      tituloDestaque="um lembrete."
      subtitulo="Na hora prevista, com o Quorum aberto, você recebe um aviso e confirma o início. Com o site fechado, nada roda."
      inicioTitulo={agendamentos.titulo}
      inicioCartao={agendamentos.cartao}
      larguraTexto={580}
      sobreposicao={<Cursor de={{ x: 980, y: 1000 }} paradas={[{ x: 968, y: 750, clique: agendamentos.clique }]} saida={agendamentos.clique + 18} />}
    >
      <Cartao estilo={{ width: 1040, padding: 0, fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 26px' }}>
          <span style={{ fontSize: 22, fontWeight: 600, color: cores.texto }}>Agendamentos de backup</span>
          <Botao variante="primario" icone={Plus} tamanho={16}>Novo agendamento</Botao>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: COLUNAS, gap: 14, padding: '12px 26px', borderTop: `1.5px solid ${cores.borda}`, borderBottom: `1.5px solid ${cores.borda}`, fontSize: 14, color: cores.textoSecundario }}>
          {['Agendamento', 'Banco', 'Próximo lembrete', 'Último backup', 'Status', 'Ativo', ''].map((coluna, indice) => (
            <span key={indice}>{coluna}</span>
          ))}
        </div>
        {linhas.map(({ nome, regra, banco, proximo, ultimo, desfecho, status }, indice) => {
          const ultimaLinha = indice === linhas.length - 1;
          const valorInterruptor = ultimaLinha ? ligado : status === 'INATIVO' ? 0 : 1;
          return (
            <div
              key={nome}
              style={{
                display: 'grid',
                gridTemplateColumns: COLUNAS,
                alignItems: 'center',
                gap: 14,
                padding: '15px 26px',
                borderBottom: ultimaLinha ? 'none' : `1.5px solid ${cores.borda}`,
                background: ultimaLinha && ativou ? `rgba(91, 156, 255, ${0.06 * (1 - progresso(passo, agendamentos.clique + 20, 30))})` : 'transparent',
                ...entradaItem(passo, agendamentos.linhas[indice] ?? 0, 10),
              }}
            >
              <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>{nome}</span>
                <span style={{ fontSize: 13, color: cores.textoSecundario }}>{regra}</span>
              </span>
              <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{banco}</span>
              <span style={{ fontFamily: fontes.numero, fontSize: 14, color: cores.texto, whiteSpace: 'nowrap' }}>
                {ultimaLinha ? <Rolante itens={['—', '01 de Jan, 01:30']} trocas={[agendamentos.clique + 4]} /> : proximo}
              </span>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <span style={{ fontSize: 15, color: cores.texto }}>{ultimo}</span>
                {desfecho ? <span style={{ fontSize: 13, color: desfecho === 'Falhou' ? cores.erro : cores.textoSecundario }}>{desfecho}</span> : null}
              </span>
              <span style={{ position: 'relative', height: 26 }}>
                {status === 'ATRASADO' ? (
                  <Selo tom="aviso" icone={AlarmClock} tamanho={14}>Atrasado</Selo>
                ) : ultimaLinha ? (
                  <>
                    <span style={{ position: 'absolute', opacity: 1 - ligado }}>
                      <Selo icone={CirclePause} tamanho={14}>Inativo</Selo>
                    </span>
                    <span style={{ position: 'absolute', opacity: ligado }}>
                      <Selo tom="sucesso" icone={CircleCheck} tamanho={14}>Ativo</Selo>
                    </span>
                  </>
                ) : (
                  <Selo tom="sucesso" icone={CircleCheck} tamanho={14}>Ativo</Selo>
                )}
              </span>
              <Interruptor ligado={valorInterruptor} />
              <span style={{ display: 'flex', gap: 14, color: cores.textoSecundario }}>
                <Play size={17} />
                <Pencil size={17} />
                <Copy size={17} />
                <Trash2 size={17} />
              </span>
            </div>
          );
        })}
      </Cartao>
    </CenaDividida>
  );
}
