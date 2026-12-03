import { SearchX } from 'lucide-react';
import { Botao, EstadoVazio } from '@/components/ui';

interface SemResultadoProps {
  titulo: string;
  descricao: string;
  aoLimpar: () => void;
}

export function SemResultado({ titulo, descricao, aoLimpar }: SemResultadoProps) {
  return (
    <EstadoVazio
      icone={SearchX}
      titulo={titulo}
      descricao={descricao}
      acao={
        <Botao variante="secundario" onClick={aoLimpar}>
          Limpar filtros
        </Botao>
      }
    />
  );
}
