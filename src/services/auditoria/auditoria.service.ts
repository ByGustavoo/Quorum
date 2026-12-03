import { clienteHttp } from '@/api/clienteHttp';
import { rotasApi } from '@/api/rotasApi';
import type { FiltrosAuditoria, PaginaAuditoriaDTO } from '@/types';

export const auditoriaService = {
  listar(filtros: FiltrosAuditoria, signal?: AbortSignal): Promise<PaginaAuditoriaDTO> {
    return clienteHttp.get<PaginaAuditoriaDTO>(rotasApi.auditoria.eventos, {
      signal,
      consulta: {
        busca: filtros.busca || undefined,
        conta: filtros.conta ?? undefined,
        categoria: filtros.categoria ?? undefined,
        modulo: filtros.modulo ?? undefined,
        resultado: filtros.resultado ?? undefined,
        periodo: filtros.periodo ?? undefined,
        pagina: filtros.pagina,
      },
    });
  },
  registrarAcesso(tela: string, signal?: AbortSignal): Promise<void> {
    return clienteHttp.post<void>(rotasApi.auditoria.acessos, { tela }, { signal });
  },
};
