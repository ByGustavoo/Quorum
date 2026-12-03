import type { AutorDTO } from '@/types/dto/administracao/AutorDTO';
import type { ContagemAuditoriaDTO } from '@/types/dto/auditoria/ContagemAuditoriaDTO';
import type { CategoriaAuditoria } from '@/types/enums/CategoriaAuditoria';
import type { ModuloAuditoria } from '@/types/enums/ModuloAuditoria';

export interface ResumoContaAuditoriaDTO {
  conta: AutorDTO;
  primeiroEventoEm: string | null;
  ultimoEventoEm: string | null;
  porModulo: ContagemAuditoriaDTO<ModuloAuditoria>[];
  porCategoria: ContagemAuditoriaDTO<CategoriaAuditoria>[];
  negados: number;
}
