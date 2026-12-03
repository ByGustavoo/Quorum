import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Bell } from 'lucide-react';
import { usePermissao } from '@/ganchos/usePermissao';
import type { AgendamentoBackupDTO } from '@/modelos/backup';
import { useAcompanhamentoBackup, useBackupLocal } from '@/provedores/ProvedorBackupLocal';
import { useTelas } from '@/provedores/ProvedorTelas';
import { ajusteOpticoDoContador, rotuloDoSino, textoDoContador } from '@/regras/avisos';
import { caminhos } from '@/rotas/caminhos';
import { ModalLembreteBackup } from './ModalLembreteBackup';
import { PainelAvisos } from './PainelAvisos';
import estilos from './SinoAvisos.module.css';

export function SinoAvisos() {
  const { lembretes, dispensarLembrete } = useAcompanhamentoBackup();
  const { fazerAgendamento } = useBackupLocal();
  const podeUsarBackup = usePermissao('BACKUP_GERENCIAR');
  const { estaOculta } = useTelas();
  const [aberto, setAberto] = useState(false);
  const [lembreteAberto, setLembreteAberto] = useState<AgendamentoBackupDTO | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [toque, setToque] = useState(0);
  const quantidadeAnterior = useRef(lembretes.length);
  const botao = useRef<HTMLButtonElement>(null);

  const quantidade = lembretes.length;
  const textoContador = textoDoContador(quantidade);

  useEffect(() => {
    if (quantidade > quantidadeAnterior.current) setToque((vez) => vez + 1);
    quantidadeAnterior.current = quantidade;
  }, [quantidade]);

  const fechar = useCallback(() => setAberto(false), []);

  const abrirLembrete = (agendamento: AgendamentoBackupDTO) => {
    setAberto(false);
    setLembreteAberto(agendamento);
    setModalAberto(true);
  };

  const fazerAgora = (agendamento: AgendamentoBackupDTO) => {
    setAberto(false);
    setModalAberto(false);
    void fazerAgendamento(agendamento);
  };

  const dispensar = (agendamento: AgendamentoBackupDTO) => {
    setModalAberto(false);
    dispensarLembrete(agendamento);
  };

  return (
    <div className={estilos.avisos}>
      <button
        ref={botao}
        type="button"
        data-gatilho-avisos
        className={estilos.sino}
        data-pendente={quantidade > 0}
        onClick={() => setAberto((valor) => !valor)}
        aria-label={rotuloDoSino(quantidade)}
        aria-expanded={aberto}
        aria-haspopup="dialog"
      >
        <Bell key={`sino-${toque}`} className={estilos.icone} size={18} strokeWidth={2} aria-hidden="true" />
        {quantidade > 0 ? (
          <span
            key={`contador-${quantidade}`}
            className={estilos.contador}
            style={{ '--caracteres-contador': textoContador.length } as CSSProperties}
            data-ajuste={ajusteOpticoDoContador(textoContador)}
            aria-hidden="true"
          >
            {textoContador}
          </span>
        ) : null}
      </button>

      <PainelAvisos
        aberto={aberto}
        lembretes={lembretes}
        podeVerAgendamentos={podeUsarBackup && !estaOculta(caminhos.backupAgendamentos)}
        aoFechar={fechar}
        aoAbrirLembrete={abrirLembrete}
        aoFazerAgora={fazerAgora}
        aoDispensar={dispensar}
        aoDispensarTodos={() => lembretes.forEach(dispensarLembrete)}
      />

      <ModalLembreteBackup
        agendamento={lembreteAberto}
        aberto={modalAberto}
        aoFazerAgora={fazerAgora}
        aoDispensar={dispensar}
        aoFechar={() => setModalAberto(false)}
        focoAoFechar={() => botao.current}
      />
    </div>
  );
}
