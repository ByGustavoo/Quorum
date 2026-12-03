import { AlarmClock, Play } from 'lucide-react';
import { Botao, Dica, Modal } from '@/componentes/ui';
import type { AgendamentoBackupDTO } from '@/modelos/backup';
import { descreverBancoDoLembrete, descreverObjetosDoLembrete } from '@/regras/acompanhamentoBackup';
import { rotuloTipoBackup } from '@/regras/backup';
import { descreverFrequencia } from '@/regras/frequenciaBackup';
import estilos from './ModalLembreteBackup.module.css';

interface ModalLembreteBackupProps {
  agendamento: AgendamentoBackupDTO | null;
  aberto: boolean;
  aoFazerAgora: (agendamento: AgendamentoBackupDTO) => void;
  aoDispensar: (agendamento: AgendamentoBackupDTO) => void;
  aoFechar: () => void;
  focoAoFechar: () => HTMLElement | null;
}

export function ModalLembreteBackup({ agendamento, aberto, aoFazerAgora, aoDispensar, aoFechar, focoAoFechar }: ModalLembreteBackupProps) {
  if (!agendamento) return null;
  const detalhes = [
    { rotulo: 'Tipo', valor: rotuloTipoBackup[agendamento.tipo] },
    { rotulo: 'Banco', valor: descreverBancoDoLembrete(agendamento) },
    { rotulo: 'Quando', valor: descreverFrequencia(agendamento.frequencia) },
    { rotulo: 'Objetos', valor: descreverObjetosDoLembrete(agendamento.selecao) },
  ];

  return (
    <Modal
      aberto={aberto}
      aoFechar={aoFechar}
      titulo="Hora do backup!"
      descricao={`Agendamento: ${agendamento.nome}`}
      tamanho="md"
      focoAoFechar={focoAoFechar}
      rodape={
        <>
          <Botao icone={Play} onClick={() => aoFazerAgora(agendamento)}>
            Fazer agora
          </Botao>
          <Botao variante="secundario" onClick={() => aoDispensar(agendamento)}>
            Agora não
          </Botao>
        </>
      }
    >
      <div className={estilos.corpo}>
        <span className={estilos.selo} aria-hidden="true">
          <AlarmClock size={18} strokeWidth={2} />
        </span>
        <dl className={estilos.detalhes}>
          {detalhes.map(({ rotulo, valor }) => (
            <div key={rotulo} className={estilos.detalhe}>
              <dt>{rotulo}:</dt>
              <Dica conteudo={valor} soSeCortado>
                <dd>{valor}</dd>
              </Dica>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  );
}
