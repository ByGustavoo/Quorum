import type { CodigoPermissao } from '@/types/enums/CodigoPermissao';
import type { PerfilConta } from '@/types/enums/PerfilConta';

export interface UsuarioDTO {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilConta;
  permissoes: CodigoPermissao[];
  simulado: boolean;
}
