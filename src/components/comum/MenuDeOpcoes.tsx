import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { Flutuante } from '@/components/ui';
import { focaveisVisiveis } from '@/utils/foco';
import estilos from './MenuDeOpcoes.module.css';

export interface OpcaoDoMenu<T extends string> {
  valor: T;
  rotulo: string;
  descricao: string;
}

interface ControleDoMenu {
  gatilho: RefObject<HTMLButtonElement>;
  aberto: boolean;
  alternar: () => void;
  fechar: (devolverFoco: boolean) => void;
}

interface MenuDeOpcoesProps<T extends string> {
  controle: ControleDoMenu;
  rotulo: string;
  titulo: string;
  opcoes: readonly OpcaoDoMenu<T>[];
  aoEscolher: (valor: T) => void;
}

const passoDaTecla: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };

export function useMenuDeOpcoes(): ControleDoMenu {
  const gatilho = useRef<HTMLButtonElement>(null);
  const [aberto, setAberto] = useState(false);

  const fechar = useCallback((devolverFoco: boolean) => {
    setAberto(false);
    if (devolverFoco) gatilho.current?.focus();
  }, []);

  const alternar = useCallback(() => setAberto((atual) => !atual), []);

  return { gatilho, aberto, alternar, fechar };
}

export function MenuDeOpcoes<T extends string>({ controle, rotulo, titulo, opcoes, aoEscolher }: MenuDeOpcoesProps<T>) {
  const menu = useRef<HTMLDivElement>(null);
  const { aberto, gatilho, fechar } = controle;

  useEffect(() => {
    if (!aberto) return;
    const quadro = requestAnimationFrame(() => menu.current?.querySelector('button')?.focus());
    return () => cancelAnimationFrame(quadro);
  }, [aberto]);

  const escolher = (valor: T) => {
    fechar(true);
    aoEscolher(valor);
  };

  const andarPelasOpcoes = (evento: KeyboardEvent<HTMLDivElement>) => {
    const passo = passoDaTecla[evento.key];
    if (!passo || !menu.current) return;
    evento.preventDefault();
    const focaveis = focaveisVisiveis(menu.current);
    const atual = focaveis.indexOf(document.activeElement as HTMLElement);
    focaveis[(atual + passo + focaveis.length) % focaveis.length]?.focus();
  };

  return (
    <Flutuante aberto={aberto} ancora={gatilho} aoFechar={fechar} rotulo={rotulo} alinhamento="fim">
      <div ref={menu} className={estilos.menu} onKeyDown={andarPelasOpcoes}>
        <p className={estilos.titulo}>{titulo}</p>
        {opcoes.map((opcao) => (
          <button key={opcao.valor} type="button" className={estilos.opcao} onClick={() => escolher(opcao.valor)}>
            <span className={estilos.rotulo}>{opcao.rotulo}</span>
            <span className={estilos.descricao}>{opcao.descricao}</span>
          </button>
        ))}
      </div>
    </Flutuante>
  );
}
