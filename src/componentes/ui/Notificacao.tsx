import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from 'react';
import { AlertTriangle, Check, Info, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { focarConteudoPrincipal } from '@/utilitarios/foco';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './Notificacao.module.css';

export type VarianteNotificacao = 'sucesso' | 'erro' | 'aviso' | 'informacao';

export interface AcaoNotificacao {
  rotulo: string;
  aoExecutar: () => void;
}

export interface MensagemNotificacao {
  id: string;
  titulo: string;
  descricao?: string;
  acao?: AcaoNotificacao;
  variante: VarianteNotificacao;
  duracao: number;
  versao: number;
  saindo: boolean;
}

export const DISTANCIA_DESLIZE_DISPENSA_PX = 72;

const iconePorVariante: Record<VarianteNotificacao, LucideIcon> = {
  sucesso: Check,
  erro: X,
  aviso: AlertTriangle,
  informacao: Info,
};

const rotuloPorVariante: Record<VarianteNotificacao, string> = {
  sucesso: 'Sucesso',
  erro: 'Erro',
  aviso: 'Atenção',
  informacao: 'Informação',
};

interface ItemNotificacaoProps {
  notificacao: MensagemNotificacao;
  pausado: boolean;
  aoDispensar: (id: string) => void;
}

function focarVizinha(origem: HTMLButtonElement) {
  const lista = origem.closest('ol');
  const vizinhos = [...(lista?.querySelectorAll<HTMLButtonElement>('[data-fechar-notificacao]') ?? [])].filter(
    (botao) => botao !== origem && !botao.closest('[data-saindo]'),
  );
  const proximo = vizinhos[vizinhos.length - 1];
  if (proximo) proximo.focus();
  else focarConteudoPrincipal();
}

export function ItemNotificacao({ notificacao, pausado, aoDispensar }: ItemNotificacaoProps) {
  const { id, titulo, descricao, acao, variante, duracao, versao, saindo } = notificacao;
  const Icone = iconePorVariante[variante];
  const [pressionado, setPressionado] = useState(false);
  const [deslize, setDeslize] = useState(0);
  const restante = useRef(duracao);
  const origemToque = useRef<number | null>(null);
  const parado = pausado || pressionado || saindo;

  useEffect(() => {
    restante.current = duracao;
  }, [versao, duracao]);

  useEffect(() => {
    if (parado) return undefined;
    const inicio = performance.now();
    const temporizador = window.setTimeout(() => aoDispensar(id), Math.max(restante.current, 0));
    return () => {
      window.clearTimeout(temporizador);
      restante.current -= performance.now() - inicio;
    };
  }, [parado, versao, id, aoDispensar]);

  const aoPressionar = (evento: PointerEvent<HTMLDivElement>) => {
    if (evento.pointerType === 'mouse' || saindo) return;
    if ((evento.target as HTMLElement).closest('button')) return;
    origemToque.current = evento.clientX;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    setPressionado(true);
  };

  const aoArrastar = (evento: PointerEvent<HTMLDivElement>) => {
    if (origemToque.current === null) return;
    setDeslize(Math.max(0, evento.clientX - origemToque.current));
  };

  const aoSoltar = () => {
    if (origemToque.current === null) return;
    origemToque.current = null;
    setPressionado(false);
    if (deslize >= DISTANCIA_DESLIZE_DISPENSA_PX) {
      aoDispensar(id);
      return;
    }
    setDeslize(0);
  };

  const aoFechar = (evento: MouseEvent<HTMLButtonElement>) => {
    const origem = evento.currentTarget;
    aoDispensar(id);
    focarVizinha(origem);
  };

  const aoExecutarAcao = () => {
    if (!acao) return;
    acao.aoExecutar();
    aoDispensar(id);
  };

  const estiloItem = {
    '--deslize': `${deslize}px`,
    '--deslize-fracao': Math.min(deslize / (DISTANCIA_DESLIZE_DISPENSA_PX * 4), 0.5),
  } as CSSProperties;

  return (
    <li
      className={juntarClasses(estilos.item, saindo && estilos.saindo)}
      style={estiloItem}
      data-saindo={saindo || undefined}
    >
      <div className={estilos.recorte}>
        <div
          className={juntarClasses(
            estilos.notificacao,
            estilos[variante],
            parado && estilos.pausada,
            deslize > 0 && estilos.arrastando,
          )}
          role={variante === 'erro' ? 'alert' : 'status'}
          aria-atomic="true"
          onPointerDown={aoPressionar}
          onPointerMove={aoArrastar}
          onPointerUp={aoSoltar}
          onPointerCancel={aoSoltar}
        >
          {versao > 0 ? <span key={`pulso-${versao}`} className={estilos.pulso} aria-hidden="true" /> : null}
          <span key={`selo-${versao}`} className={estilos.selo} aria-hidden="true">
            <Icone size={16} strokeWidth={2.25} />
          </span>
          <div className={estilos.textos}>
            <p className={estilos.titulo}>
              <span className="visualmente-oculto">{rotuloPorVariante[variante]}: </span>
              {titulo}
              {versao > 0 ? (
                <span key={`repeticao-${versao}`} className={juntarClasses(estilos.repeticao, 'numeros')}>
                  <span aria-hidden="true">{versao + 1}×</span>
                  <span className="visualmente-oculto">, {versao + 1} vezes</span>
                </span>
              ) : null}
            </p>
            {descricao ? <p className={estilos.descricao}>{descricao}</p> : null}
          </div>
          {acao ? (
            <button
              type="button"
              className={estilos.acao}
              onClick={aoExecutarAcao}
              tabIndex={saindo ? -1 : undefined}
            >
              {acao.rotulo}
            </button>
          ) : null}
          <button
            type="button"
            className={estilos.fechar}
            onClick={aoFechar}
            aria-label="Fechar notificação"
            tabIndex={saindo ? -1 : undefined}
            data-fechar-notificacao
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
          <span
            key={versao}
            className={juntarClasses(estilos.progresso, parado && estilos.progressoPausado)}
            style={{ animationDuration: `${duracao}ms` }}
            aria-hidden="true"
          />
        </div>
      </div>
    </li>
  );
}

interface AreaNotificacoesProps {
  children: ReactNode;
  quantidade: number;
  aoPausar: (pausado: boolean) => void;
}

export function AreaNotificacoes({ children, quantidade, aoPausar }: AreaNotificacoesProps) {
  const areaRef = useRef<HTMLElement>(null);
  const [comPonteiro, setComPonteiro] = useState(false);
  const [comFoco, setComFoco] = useState(false);
  const [abaOculta, setAbaOculta] = useState(() => document.visibilityState === 'hidden');

  useEffect(() => {
    const atualizar = () => setAbaOculta(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', atualizar);
    return () => document.removeEventListener('visibilitychange', atualizar);
  }, []);

  useEffect(() => {
    if (quantidade === 0) setComPonteiro(false);
    setComFoco(Boolean(areaRef.current?.contains(document.activeElement)));
  }, [quantidade]);

  const pausado = comPonteiro || comFoco || abaOculta;

  useEffect(() => {
    aoPausar(pausado);
  }, [pausado, aoPausar]);

  const aoPerderFoco = (evento: FocusEvent<HTMLElement>) => {
    if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) setComFoco(false);
  };

  return createPortal(
    <section
      ref={areaRef}
      className={estilos.area}
      aria-label="Notificações"
      onPointerEnter={(evento) => evento.pointerType === 'mouse' && setComPonteiro(true)}
      onPointerLeave={(evento) => evento.pointerType === 'mouse' && setComPonteiro(false)}
      onFocus={() => setComFoco(true)}
      onBlur={aoPerderFoco}
    >
      <ol className={estilos.lista} aria-live="polite" aria-relevant="additions">
        {children}
      </ol>
    </section>,
    document.body,
  );
}
