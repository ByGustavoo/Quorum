import { Paginacao } from '@/components/ui';
import { formatarNumero } from '@/utils/formatacao';
import type { PaginaLocal } from '@/utils/paginacaoLocal';

interface PaginacaoDaListaProps {
  pagina: PaginaLocal<unknown>;
  total: number;
  rotulo: string;
  aoMudar: (pagina: number) => void;
  className?: string;
}

export function PaginacaoDaLista({ pagina, total, rotulo, aoMudar, className }: PaginacaoDaListaProps) {
  if (pagina.totalPaginas <= 1) return null;
  return (
    <Paginacao
      rotulo={rotulo}
      resumo={`${formatarNumero(pagina.primeiro)} a ${formatarNumero(pagina.ultimo)} de ${formatarNumero(total)}`}
      pagina={pagina.pagina}
      totalPaginas={pagina.totalPaginas}
      aoMudar={aoMudar}
      className={className}
    />
  );
}
