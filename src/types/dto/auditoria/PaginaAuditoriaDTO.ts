import type { AutorDTO } from '@/types/dto/administracao/AutorDTO';
import type { EventoAuditoriaDTO } from '@/types/dto/auditoria/EventoAuditoriaDTO';
import type { ResumoContaAuditoriaDTO } from '@/types/dto/auditoria/ResumoContaAuditoriaDTO';

export interface PaginaAuditoriaDTO {
  geradoEm: string;
  itens: EventoAuditoriaDTO[];
  pagina: number;
  itensPorPagina: number;
  totalItens: number;
  totalPaginas: number;
  totalRegistrados: number;
  registradosDesde: string | null;
  contas: AutorDTO[];
  resumoDaConta: ResumoContaAuditoriaDTO | null;
}
