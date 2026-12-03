import type { CodigoPermissao } from '@/types/enums/CodigoPermissao';
import type { PerfilConta } from '@/types/enums/PerfilConta';

export interface PermissoesContaDTO {
  perfil: PerfilConta;
  permissoes: CodigoPermissao[];
}
