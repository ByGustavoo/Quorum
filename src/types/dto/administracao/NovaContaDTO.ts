import type { CodigoPermissao } from '@/types/enums/CodigoPermissao';
import type { PerfilConta } from '@/types/enums/PerfilConta';

export interface NovaContaDTO {
  nome: string;
  email: string;
  perfil: PerfilConta;
  permissoes: CodigoPermissao[];
  ativa: boolean;
}
