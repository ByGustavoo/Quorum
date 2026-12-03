import { useEffect, useId, useRef, useState } from 'react';
import type { AnimationEvent, CSSProperties, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { AlarmClock, BellOff, CalendarClock, CheckCheck, Play, X } from 'lucide-react';
import { Dica } from '@/components/ui/Dica';
import { EstadoVazio } from '@/components/ui/EstadoVazio';
import { useCliqueFora } from '@/hooks/useCliqueFora';
import { useIndicadoresRolagem } from '@/hooks/useIndicadoresRolagem';
import type { AgendamentoBackupDTO } from '@/types';
import { ENTRADAS_ESCALONADAS_PAINEL_AVISOS, ESPERA_MAXIMA_SAIDA_PAINEL_AVISOS_MS, rotuloDosNovos } from '@/constants/aviso/avisos';
import { caminhos } from '@/routes/caminhos';
import { formatarHorario } from '@/utils/formatacao';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './PainelAvisos.module.css';

const SELETOR_GATILHO_AVISOS = '[data-gatilho-avisos]';

interface PainelAvisosProps {
  aberto: boolean;
  lembretes: AgendamentoBackupDTO[];
  podeVerAgendamentos: boolean;
  aoFechar: () => void;
  aoAbrirLembrete: (agendamento: AgendamentoBackupDTO) => void;
  aoFazerAgora: (agendamento: AgendamentoBackupDTO) => void;
  aoDispensar: (agendamento: AgendamentoBackupDTO) => void;
  aoDispensarTodos: () => void;
}

function atrasoDeEntrada(indice: number): CSSProperties {
  return { '--i': Math.min(indice, ENTRADAS_ESCALONADAS_PAINEL_AVISOS) } as CSSProperties;
}

function usePresencaDoPainel(aberto: boolean) {
  const [montado, setMontado] = useState(aberto);

  useEffect(() => {
    if (aberto) {
      setMontado(true);
      return undefined;
    }
    const temporizador = window.setTimeout(() => setMontado(false), ESPERA_MAXIMA_SAIDA_PAINEL_AVISOS_MS);
    return () => window.clearTimeout(temporizador);
  }, [aberto]);

  const aoTerminarAnimacao = (evento: AnimationEvent<HTMLDivElement>) => {
    if (!aberto && evento.target === evento.currentTarget) setMontado(false);
  };

  return { visivel: aberto || montado, saindo: !aberto && montado, aoTerminarAnimacao };
}

function useFecharComEscape(aberto: boolean, aoFechar: () => void) {
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') aoFechar();
    };
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [aberto, aoFechar]);
}

function useFocoDepoisDeDispensar(quantidade: number, painelRef: RefObject<HTMLDivElement>, tituloRef: RefObject<HTMLHeadingElement>) {
  const focoPendente = useRef<number | null>(null);

  useEffect(() => {
    if (focoPendente.current === null || !painelRef.current) return;
    const linhas = painelRef.current.querySelectorAll<HTMLElement>('[data-aviso-novo]');
    const alvo = linhas[Math.min(focoPendente.current, linhas.length - 1)];
    focoPendente.current = null;
    (alvo ?? tituloRef.current)?.focus();
  }, [quantidade, painelRef, tituloRef]);

  return (indice: number) => {
    focoPendente.current = indice;
  };
}

interface LinhaLembreteProps {
  agendamento: AgendamentoBackupDTO;
  indice: number;
  aoAbrir: () => void;
  aoFazerAgora: () => void;
  aoDispensar: () => void;
}

function LinhaLembrete({ agendamento, indice, aoAbrir, aoFazerAgora, aoDispensar }: LinhaLembreteProps) {
  return (
    <li className={juntarClasses(estilos.linha, estilos.entradaEmCascata)} style={atrasoDeEntrada(indice)}>
      <button type="button" className={estilos.item} onClick={aoAbrir} data-aviso-novo>
        <span className={juntarClasses(estilos.icone, estilos.atencao)} aria-hidden="true">
          <AlarmClock size={16} strokeWidth={2} />
        </span>
        <span className={estilos.texto}>
          <span className={estilos.tituloAviso}>Hora do backup!</span>
          <span className={estilos.descricao}>Agendamento: {agendamento.nome}</span>
        </span>
        <span className={estilos.meta}>
          {agendamento.lembreteEm ? (
            <span className={juntarClasses(estilos.horario, 'numeros')}>{formatarHorario(agendamento.lembreteEm)}</span>
          ) : null}
        </span>
      </button>

      <div className={estilos.acoes}>
        <Dica conteudo="Fazer agora">
          <button type="button" className={estilos.acao} onClick={aoFazerAgora} aria-label={`Fazer agora: ${agendamento.nome}`}>
            <Play size={15} strokeWidth={2} aria-hidden="true" />
            <span className={estilos.rotuloAcao}>Fazer agora</span>
          </button>
        </Dica>
        <Dica conteudo="Agora não">
          <button type="button" className={estilos.acao} onClick={aoDispensar} aria-label={`Agora não: ${agendamento.nome}`}>
            <X size={15} strokeWidth={2.25} aria-hidden="true" />
            <span className={estilos.rotuloAcao}>Agora não</span>
          </button>
        </Dica>
      </div>
    </li>
  );
}

export function PainelAvisos({
  aberto,
  lembretes,
  podeVerAgendamentos,
  aoFechar,
  aoAbrirLembrete,
  aoFazerAgora,
  aoDispensar,
  aoDispensarTodos,
}: PainelAvisosProps) {
  const painelRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const idGrupo = useId();
  const { visivel, saindo, aoTerminarAnimacao } = usePresencaDoPainel(aberto);
  const rolagem = useIndicadoresRolagem<HTMLDivElement>([visivel, lembretes.length]);
  const focarDepois = useFocoDepoisDeDispensar(lembretes.length, painelRef, tituloRef);

  useCliqueFora(aberto, [painelRef, SELETOR_GATILHO_AVISOS, '[role="tooltip"]'], aoFechar);
  useFecharComEscape(aberto, aoFechar);

  useEffect(() => {
    const painel = painelRef.current;
    if (painel) painel.inert = saindo;
  }, [saindo, visivel]);

  if (!visivel) return null;

  const novos = lembretes.length;

  return (
    <div
      ref={painelRef}
      className={juntarClasses(estilos.painel, saindo && estilos.painelSaindo)}
      role="dialog"
      aria-label="Avisos"
      onAnimationEnd={aoTerminarAnimacao}
    >
      <header className={estilos.cabecalho}>
        <div className={estilos.titulos}>
          <h2 ref={tituloRef} className={estilos.titulo} tabIndex={-1}>
            Avisos
          </h2>
          <span className={juntarClasses(estilos.contagem, novos > 0 && estilos.contagemNova, 'numeros')}>{rotuloDosNovos(novos)}</span>
        </div>
        {novos > 0 ? (
          <button
            type="button"
            className={estilos.dispensarTodos}
            onClick={() => {
              focarDepois(0);
              aoDispensarTodos();
            }}
          >
            <CheckCheck size={15} strokeWidth={2} aria-hidden="true" />
            Dispensar todos
          </button>
        ) : null}
      </header>

      {novos === 0 ? (
        <div className={estilos.estado}>
          <EstadoVazio icone={BellOff} titulo="Nenhum aviso" descricao="Nada exige sua atenção no momento." compacto />
        </div>
      ) : (
        <div className={estilos.molduraRolagem} {...(rolagem.abaixo ? { 'data-abaixo': '' } : {})}>
          <div ref={rolagem.ref} className={estilos.rolagem} onScroll={rolagem.medir}>
            <section className={juntarClasses(estilos.grupo, estilos.atencao)} aria-labelledby={idGrupo}>
              <h3 id={idGrupo} className={estilos.tituloGrupo}>
                <span className={estilos.ponto} aria-hidden="true" />
                Lembretes de backup
                <span className={juntarClasses(estilos.contagemGrupo, 'numeros')}>{novos}</span>
              </h3>
              <ul className={estilos.lista}>
                {lembretes.map((agendamento, indice) => (
                  <LinhaLembrete
                    key={agendamento.id}
                    agendamento={agendamento}
                    indice={indice}
                    aoAbrir={() => aoAbrirLembrete(agendamento)}
                    aoFazerAgora={() => aoFazerAgora(agendamento)}
                    aoDispensar={() => {
                      focarDepois(indice);
                      aoDispensar(agendamento);
                    }}
                  />
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}

      {podeVerAgendamentos ? (
        <footer className={estilos.rodape}>
          <Link className={estilos.linkRodape} to={caminhos.backupAgendamentos} onClick={aoFechar}>
            <CalendarClock size={15} strokeWidth={2} aria-hidden="true" />
            Ver agendamentos
          </Link>
        </footer>
      ) : null}
    </div>
  );
}
