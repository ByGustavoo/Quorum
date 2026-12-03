import { clienteHttp } from '@/api/clienteHttp';
import { rotasApi } from '@/api/rotasApi';
import type { ContaDTO, EdicaoContaDTO, ListaContasDTO, NovaContaDTO, PermissoesContaDTO } from '@/types';

export const administracaoService = {
  listarContas(signal?: AbortSignal): Promise<ListaContasDTO> {
    return clienteHttp.get<ListaContasDTO>(rotasApi.administracao.contas, { signal });
  },
  criarConta(conta: NovaContaDTO, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.post<ContaDTO>(rotasApi.administracao.contas, conta, { signal });
  },
  editarConta(id: string, edicao: EdicaoContaDTO, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.patch<ContaDTO>(rotasApi.administracao.conta(id), edicao, { signal });
  },
  mudarPermissoes(id: string, permissoes: PermissoesContaDTO, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.put<ContaDTO>(rotasApi.administracao.permissoes(id), permissoes, { signal });
  },
  excluirConta(id: string, signal?: AbortSignal): Promise<void> {
    return clienteHttp.delete<void>(rotasApi.administracao.conta(id), { signal });
  },
  reenviarConvite(id: string, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.post<ContaDTO>(rotasApi.administracao.convite(id), undefined, { signal });
  },
  encerrarSessoes(id: string, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.delete<ContaDTO>(rotasApi.administracao.sessoes(id), { signal });
  },
  desbloquearConta(id: string, signal?: AbortSignal): Promise<ContaDTO> {
    return clienteHttp.delete<ContaDTO>(rotasApi.administracao.bloqueio(id), { signal });
  },
};
