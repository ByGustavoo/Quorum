import { Component, createRef } from 'react';
import type { ReactNode } from 'react';
import { prefereMovimentoReduzido } from '@/utilitarios/graficos';
import estilos from './TransicaoDeTela.module.css';

const LIMITE_DA_SAIDA_MS = 600;

interface TransicaoDeTelaProps {
  chave: string;
  children: ReactNode;
}

interface TelaQueSai {
  copia: HTMLElement;
  retangulo: DOMRect;
}

export class TransicaoDeTela extends Component<TransicaoDeTelaProps> {
  private readonly paginaRef = createRef<HTMLDivElement>();
  private readonly camadasRef = createRef<HTMLDivElement>();

  getSnapshotBeforeUpdate(anteriores: TransicaoDeTelaProps): TelaQueSai | null {
    if (anteriores.chave === this.props.chave || prefereMovimentoReduzido()) return null;
    const tela = this.paginaRef.current?.firstElementChild;
    if (!(tela instanceof HTMLElement)) return null;
    const retangulo = tela.getBoundingClientRect();
    if (retangulo.height === 0 || retangulo.bottom <= 0 || retangulo.top >= window.innerHeight) return null;
    return { copia: tela.cloneNode(true) as HTMLElement, retangulo };
  }

  componentDidUpdate(_anteriores: TransicaoDeTelaProps, _estado: unknown, saida: TelaQueSai | null) {
    if (!saida) return;
    this.paginaRef.current?.setAttribute('data-navegou', '');
    const camadas = this.camadasRef.current;
    if (!camadas) return;

    const { copia, retangulo } = saida;
    const topo = Math.max(retangulo.top, 0);
    const camada = document.createElement('div');
    camada.className = estilos.saindo ?? '';
    camada.setAttribute('aria-hidden', 'true');
    camada.inert = true;
    camada.style.top = `${topo}px`;
    camada.style.left = `${retangulo.left}px`;
    camada.style.width = `${retangulo.width}px`;
    camada.style.height = `${Math.max(window.innerHeight - topo, 0)}px`;
    copia.removeAttribute('id');
    copia.querySelectorAll('[id]').forEach((elemento) => {
      if (!elemento.closest('svg')) elemento.removeAttribute('id');
    });
    copia.style.marginTop = `${retangulo.top - topo}px`;
    camada.append(copia);
    camadas.replaceChildren(camada);

    const remover = () => camada.remove();
    camada.addEventListener('animationend', (evento) => {
      if (evento.target === camada) remover();
    });
    window.setTimeout(remover, LIMITE_DA_SAIDA_MS);
  }

  render() {
    return (
      <>
        <div ref={this.paginaRef} className={estilos.pagina}>
          {this.props.children}
        </div>
        <div ref={this.camadasRef} className={estilos.camadas} />
      </>
    );
  }
}
