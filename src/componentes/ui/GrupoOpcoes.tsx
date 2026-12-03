import { useId, useLayoutEffect, useRef, useState } from 'react';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './GrupoOpcoes.module.css';

export interface OpcaoGrupo<T extends string> {
  valor: T;
  rotulo: string;
}

export interface GrupoOpcoesProps<T extends string> {
  rotulo: string;
  opcoes: OpcaoGrupo<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
  tamanho?: 'sm' | 'md';
  className?: string;
}

function medirEscolhida(grupo: HTMLDivElement) {
  const escolhida = grupo.querySelector<HTMLElement>('input:checked + span');
  if (!escolhida) {
    grupo.style.removeProperty('--largura-escolhida');
    return false;
  }
  let inicio = 0;
  let topo = 0;
  let elemento: Element | null = escolhida;
  while (elemento instanceof HTMLElement && elemento !== grupo) {
    inicio += elemento.offsetLeft;
    topo += elemento.offsetTop;
    elemento = elemento.offsetParent;
  }
  grupo.style.setProperty('--inicio-escolhida', `${inicio}px`);
  grupo.style.setProperty('--topo-escolhida', `${topo}px`);
  grupo.style.setProperty('--largura-escolhida', `${escolhida.offsetWidth}px`);
  grupo.style.setProperty('--altura-escolhida', `${escolhida.offsetHeight}px`);
  return true;
}

export function GrupoOpcoes<T extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  tamanho = 'md',
  className,
}: GrupoOpcoesProps<T>) {
  const nome = useId();
  const grupoRef = useRef<HTMLDivElement>(null);
  const [medido, setMedido] = useState(false);
  const [deslizando, setDeslizando] = useState(false);

  useLayoutEffect(() => {
    const grupo = grupoRef.current;
    if (!grupo) return;
    setMedido(medirEscolhida(grupo));
  }, [valor, opcoes]);

  useLayoutEffect(() => {
    const grupo = grupoRef.current;
    if (!grupo) return;
    const observador = new ResizeObserver(() => medirEscolhida(grupo));
    observador.observe(grupo);
    const quadro = requestAnimationFrame(() => setDeslizando(true));
    return () => {
      observador.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div
      ref={grupoRef}
      role="radiogroup"
      aria-label={rotulo}
      className={juntarClasses(
        estilos.grupo,
        estilos[tamanho],
        medido && estilos.medido,
        deslizando && estilos.deslizando,
        className,
      )}
    >
      <span className={estilos.indicador} aria-hidden="true" />
      {opcoes.map((opcao) => (
        <label key={opcao.valor} className={estilos.opcao}>
          <input
            type="radio"
            name={nome}
            value={opcao.valor}
            checked={valor === opcao.valor}
            onChange={() => aoMudar(opcao.valor)}
            className={estilos.entrada}
          />
          <span className={estilos.rotulo}>{opcao.rotulo}</span>
        </label>
      ))}
    </div>
  );
}
