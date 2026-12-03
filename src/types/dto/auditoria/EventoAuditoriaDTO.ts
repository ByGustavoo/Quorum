import type { AutorDTO } from '@/types/dto/administracao/AutorDTO';
import type { AlvoAuditoriaDTO } from '@/types/dto/auditoria/AlvoAuditoriaDTO';
import type { MudancaAuditoriaDTO } from '@/types/dto/auditoria/MudancaAuditoriaDTO';
import type { CategoriaAuditoria } from '@/types/enums/CategoriaAuditoria';
import type { CodigoPermissao } from '@/types/enums/CodigoPermissao';
import type { ModuloAuditoria } from '@/types/enums/ModuloAuditoria';
import type { ResultadoAuditoria } from '@/types/enums/ResultadoAuditoria';
import type { TipoEventoAuditoria } from '@/types/enums/TipoEventoAuditoria';

export interface EventoAuditoriaDTO {
  id: string;
  ocorridoEm: string;
  tipo: TipoEventoAuditoria;
  categoria: CategoriaAuditoria;
  modulo: ModuloAuditoria;
  resultado: ResultadoAuditoria;
  conta: AutorDTO | null;
  emailInformado: string | null;
  alvo: AlvoAuditoriaDTO | null;
  mudancas: MudancaAuditoriaDTO[];
  concedidas: CodigoPermissao[];
  revogadas: CodigoPermissao[];
  motivo: string | null;
  requisicao: { metodo: string; caminho: string } | null;
  origem: { ip: string | null; navegador: string | null };
}
