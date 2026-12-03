import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Ban, ChevronDown, CircleCheck, Download, Maximize2, OctagonX, RotateCcw, X } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { BotaoIcone } from '@/components/ui/BotaoIcone';
import { Dica } from '@/components/ui/Dica';
import { IndicadorGiratorio } from '@/components/ui/IndicadorGiratorio';
import { useAcompanhamentoBackup, useBackupLocal } from '@/providers/ProvedorBackupLocal';
import type { ExecucaoAcompanhada } from '@/providers/ProvedorBackupLocal';
import { duracaoDaSaida, useListaComSaida } from '@/hooks/useListaComSaida';
import {
  descreverAndamento,
  emAndamento,
  fraseDoResumo,
  resumirAcompanhamento,
  resumirDesfecho,
  tempoNaBarraMs,
} from '@/constants/backup/acompanhamentoBackup';
import { formatarCronometro } from '@/utils/formatacao';
import { focarConteudoPrincipal } from '@/utils/foco';
import { juntarClasses } from '@/utils/juntarClasses';
import { ComoFuncionaSegundoPlano } from './ComoFuncionaSegundoPlano';
import { ProgressoExecucao } from './ProgressoExecucao';
import estilos from './AcompanhamentoBackup.module.css';

const VARIAVEL_DA_ALTURA = '--altura-acompanhamento-backup';
const PAUSA_APOS_INTERACAO_MS = 5000;
const DURACAO_SAIDA_DA_LINHA_MS = 420;
const DURACAO_SAIDA_DO_CARTAO_MS = 320;

function tornarInerte(elemento: HTMLElement | null, inerte: boolean, focoDeVolta: () => void) {
  if (!elemento || elemento.inert === inerte) return;
  const tinhaFoco = inerte && elemento.contains(document.activeElement);
  elemento.inert = inerte;
  if (tinhaFoco) focoDeVolta();
}

function chaveDaExecucao(item: ExecucaoAcompanhada): string {
  return item.execucao.id;
}

function tempoDecorrido({ execucao }: ExecucaoAcompanhada, agora: number): number {
  return execucao.duracaoMs ?? agora - new Date(execucao.iniciadaEm).getTime();
}

function IconeDaSituacao({ acompanhada }: { acompanhada: ExecucaoAcompanhada }) {
  switch (acompanhada.execucao.situacao) {
    case 'EM_ANDAMENTO':
      return <IndicadorGiratorio tamanho={16} />;
    case 'CONCLUIDO':
      return <CircleCheck size={16} strokeWidth={2} aria-hidden="true" />;
    case 'FALHOU':
      return <OctagonX size={16} strokeWidth={2} aria-hidden="true" />;
    case 'CANCELADO':
      return <Ban size={16} strokeWidth={2} aria-hidden="true" />;
  }
}

function LinhaDaExecucao({ acompanhada, agora }: { acompanhada: ExecucaoAcompanhada; agora: number }) {
  const { abrirDetalhes } = useBackupLocal();
  const { dispensar, pedirCancelamento, baixar, tentarDeNovo } = useAcompanhamentoBackup();
  const { execucao, entrega, local } = acompanhada;
  const rodando = emAndamento(execucao);
  const paraBaixar = entrega === 'PARA_BAIXAR';
  const podeTentar = execucao.situacao === 'FALHOU' && acompanhada.pedido !== null;

  return (
    <div className={juntarClasses(estilos.linha, estilos[execucao.situacao])}>
      <span className={estilos.icone}>
        <IconeDaSituacao acompanhada={acompanhada} />
      </span>
      <div className={estilos.textos}>
        <Dica conteudo={execucao.nome} soSeCortado>
          <p className={estilos.nome}>{execucao.nome}</p>
        </Dica>
        {rodando ? null : (
          <p className={estilos.desfecho} role={execucao.situacao === 'FALHOU' ? 'alert' : 'status'}>
            {resumirDesfecho(execucao, entrega, local)}
          </p>
        )}
      </div>
      <div className={estilos.acoesDaLinha}>
        <BotaoIcone icone={Maximize2} tamanho="sm" rotulo={`Ver os detalhes de ${execucao.nome}`} dica="Ver detalhes" data-ver-detalhes={execucao.id} onClick={() => abrirDetalhes(execucao.id)} />
        {rodando ? (
          <BotaoIcone icone={X} tamanho="sm" rotulo={`Cancelar ${execucao.nome}`} dica="Cancelar backup" onClick={() => pedirCancelamento(execucao.id)} />
        ) : (
          <BotaoIcone icone={X} tamanho="sm" rotulo={`Dispensar o aviso de ${execucao.nome}`} dica="Dispensar" onClick={() => dispensar(execucao.id)} />
        )}
      </div>

      {rodando ? (
        <div className={estilos.progresso}>
          <ProgressoExecucao execucao={execucao} />
          <p className={estilos.andamento}>
            <span>{descreverAndamento(execucao)}</span>
            <span className="numeros">{formatarCronometro(tempoDecorrido(acompanhada, agora))}</span>
          </p>
          {acompanhada.semResposta ? <p className={estilos.semResposta}>Sem resposta da API. Tentando de novo…</p> : null}
        </div>
      ) : null}

      {paraBaixar || podeTentar ? (
        <div className={estilos.acaoPrincipal}>
          {paraBaixar ? (
            <Botao tamanho="sm" icone={Download} onClick={() => baixar(execucao.id)}>
              Baixar backup
            </Botao>
          ) : null}
          {podeTentar ? (
            <Botao tamanho="sm" variante="secundario" icone={RotateCcw} onClick={() => tentarDeNovo(execucao.id)}>
              Tentar de novo
            </Botao>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface CartaoAcompanhamentoProps {
  visiveis: ExecucaoAcompanhada[];
  saindo: boolean;
}

function CartaoAcompanhamento({ visiveis, saindo }: CartaoAcompanhamentoProps) {
  const { dispensar } = useAcompanhamentoBackup();
  const [recolhido, setRecolhido] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());
  const raiz = useRef<HTMLElement>(null);
  const alternador = useRef<HTMLButtonElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const pausadoAte = useRef(0);
  const interagindo = useRef(false);

  const linhas = useListaComSaida(visiveis, chaveDaExecucao, DURACAO_SAIDA_DA_LINHA_MS);
  const emCurso = visiveis.filter((item) => emAndamento(item.execucao));
  const rodando = emCurso.length;
  const unico = rodando === 1 ? emCurso[0] : undefined;
  const resumo = resumirAcompanhamento(visiveis.map((item) => item.execucao));
  const resultados = visiveis.length - rodando;
  const ultimoResultado = useRef(resultados);
  const ultimoRodando = useRef(rodando);

  useEffect(() => {
    if (resultados > ultimoResultado.current || rodando > ultimoRodando.current) setRecolhido(false);
    ultimoResultado.current = resultados;
    ultimoRodando.current = rodando;
  }, [resultados, rodando]);

  useEffect(() => {
    const temporizador = window.setInterval(() => setAgora(Date.now()), 1000);
    return () => window.clearInterval(temporizador);
  }, []);

  useEffect(() => {
    if (saindo || interagindo.current || agora < pausadoAte.current) return;
    for (const item of visiveis) {
      const tempo = tempoNaBarraMs(item.execucao, item.entrega);
      if (tempo !== null && item.encerradaEm !== null && agora - item.encerradaEm > tempo) dispensar(item.execucao.id);
    }
  }, [agora, visiveis, dispensar, saindo]);

  useEffect(() => {
    const elemento = raiz.current;
    const estilo = document.documentElement.style;
    if (!elemento) return;
    const observador = new ResizeObserver(() => estilo.setProperty(VARIAVEL_DA_ALTURA, `${window.innerHeight - elemento.offsetTop}px`));
    observador.observe(elemento);
    return () => {
      observador.disconnect();
      estilo.removeProperty(VARIAVEL_DA_ALTURA);
    };
  }, []);

  useEffect(() => {
    tornarInerte(raiz.current, saindo, focarConteudoPrincipal);
  }, [saindo]);

  useEffect(() => {
    tornarInerte(corpo.current, recolhido, () => alternador.current?.focus());
  }, [recolhido]);

  const pausar = () => {
    interagindo.current = true;
  };
  const retomar = () => {
    interagindo.current = false;
    pausadoAte.current = Date.now() + PAUSA_APOS_INTERACAO_MS;
  };
  const focarAlternador = () => alternador.current?.focus();

  return (
    <section
      ref={raiz}
      className={juntarClasses(estilos.cartao, saindo && estilos.cartaoSaindo)}
      aria-label="Acompanhamento dos backups"
      onMouseEnter={pausar}
      onMouseLeave={retomar}
      onFocus={pausar}
      onBlur={retomar}
    >
      <header className={estilos.cabecalho}>
        <p className={estilos.resumo} aria-live="polite">
          {fraseDoResumo(resumo, 0)}
        </p>
        <BotaoIcone
          ref={alternador}
          icone={ChevronDown}
          tamanho="sm"
          className={estilos.alternador}
          rotulo={recolhido ? 'Mostrar os backups' : 'Recolher os backups'}
          aria-expanded={!recolhido}
          onClick={() => setRecolhido(!recolhido)}
        />
      </header>
      <div className={estilos.recolhivel} data-aberto={recolhido && unico ? 'true' : 'false'} aria-hidden={!recolhido || !unico}>
        <div className={estilos.conteudoRecolhivel}>
          {unico ? (
            <div className={estilos.filete}>
              <ProgressoExecucao execucao={unico.execucao} />
            </div>
          ) : null}
        </div>
      </div>
      <div ref={corpo} className={estilos.recolhivel} data-aberto={recolhido ? 'false' : 'true'}>
        <div className={estilos.conteudoRecolhivel}>
          <ul className={estilos.lista}>
            {linhas.map(({ chave, item, saindo: linhaSaindo, chegou }, indice) => (
              <li
                key={chave}
                className={juntarClasses(estilos.item, chegou && estilos.itemChegando, linhaSaindo && estilos.itemSaindo)}
                style={{ '--indice': indice } as CSSProperties}
                ref={(elemento) => tornarInerte(elemento, linhaSaindo, focarAlternador)}
              >
                <div className={estilos.recorte}>
                  <LinhaDaExecucao acompanhada={item} agora={agora} />
                </div>
              </li>
            ))}
          </ul>
          {rodando > 0 ? (
            <footer className={estilos.rodape}>
              <p className={estilos.aviso}>Não feche nem recarregue esta aba até terminar.</p>
              <ComoFuncionaSegundoPlano />
            </footer>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function AcompanhamentoBackup() {
  const { acompanhadas } = useAcompanhamentoBackup();
  const visiveis = acompanhadas.filter((item) => !item.dispensada);
  const ativo = visiveis.length > 0;
  const [montado, setMontado] = useState(ativo);
  const ultimasVisiveis = useRef(visiveis);

  if (ativo) ultimasVisiveis.current = visiveis;

  useEffect(() => {
    if (ativo) {
      setMontado(true);
      return;
    }
    const temporizador = window.setTimeout(() => setMontado(false), duracaoDaSaida(DURACAO_SAIDA_DO_CARTAO_MS));
    return () => window.clearTimeout(temporizador);
  }, [ativo]);

  if (!ativo && !montado) return null;
  return <CartaoAcompanhamento visiveis={ativo ? visiveis : ultimasVisiveis.current} saindo={!ativo} />;
}
