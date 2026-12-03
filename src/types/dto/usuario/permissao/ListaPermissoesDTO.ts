import type { ObjetoComPermissoesDTO } from '@/types/dto/usuario/permissao/ObjetoComPermissoesDTO';
import type { PapelDasPermissoesDTO } from '@/types/dto/usuario/permissao/PapelDasPermissoesDTO';
import type { PrivilegioPadraoDTO } from '@/types/dto/usuario/permissao/PrivilegioPadraoDTO';

export interface ListaPermissoesDTO {
  geradoEm: string;
  banco: string;
  papelDaConexao: string;
  papeis: PapelDasPermissoesDTO[];
  objetos: ObjetoComPermissoesDTO[];
  privilegiosPadrao: PrivilegioPadraoDTO[];
}
