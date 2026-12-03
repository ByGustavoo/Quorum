import type { ReactNode } from 'react';
import { juntarClasses } from '@/utils/juntarClasses';
import { EsqueletoPontosDeAtencao, PontosDeAtencao } from './PontosDeAtencao';
import type { ItemDeAtencao } from './PontosDeAtencao';
import estilos from './Panorama.module.css';

interface PanoramaProps {
  figura: ReactNode;
  pontos: ReactNode;
  proporcao?: 'equilibrada' | 'figura-larga';
}

export function Panorama({ figura, pontos, proporcao = 'figura-larga' }: PanoramaProps) {
  const sozinho = !figura || !pontos;
  return (
    <div className={estilos.conteiner}>
      <div className={juntarClasses(estilos.panorama, estilos[proporcao], sozinho && estilos.soFigura)}>
        {figura ? <div className={estilos.figura}>{figura}</div> : null}
        {pontos ? <div className={estilos.pontos}>{pontos}</div> : null}
      </div>
    </div>
  );
}

interface PanoramaDaListaProps {
  emEspera: boolean;
  visivel: boolean;
  esqueletoDaFigura: ReactNode;
  figura: ReactNode;
  itens: ItemDeAtencao[];
  descricao: string;
  linhasPorFrase: number[];
}

export function PanoramaDaLista({ emEspera, visivel, esqueletoDaFigura, figura, itens, descricao, linhasPorFrase }: PanoramaDaListaProps) {
  if (emEspera) {
    return (
      <Panorama
        figura={esqueletoDaFigura}
        pontos={<EsqueletoPontosDeAtencao descricao={descricao} linhasPorFrase={linhasPorFrase} variante="lateral" />}
      />
    );
  }
  if (!visivel) return null;
  return (
    <Panorama
      figura={figura}
      pontos={itens.length > 0 ? <PontosDeAtencao descricao={descricao} variante="lateral" itens={itens} /> : null}
    />
  );
}
