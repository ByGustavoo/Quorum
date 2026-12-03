import type { AutorDTO } from '@/types/dto/administracao/AutorDTO';
import type { ConviteDTO } from '@/types/dto/administracao/ConviteDTO';
import type { CodigoPermissao } from '@/types/enums/CodigoPermissao';
import type { PerfilConta } from '@/types/enums/PerfilConta';

export interface ContaDTO {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilConta;
  permissoes: CodigoPermissao[];
  ativa: boolean;
  inicial: boolean;
  criadaEm: string;
  criadaPor: AutorDTO | null;
  atualizadaEm: string;
  ultimoAcessoEm: string | null;
  convite: ConviteDTO | null;
  bloqueadaAte: string | null;
  sessoesAtivas: number;
  conexoesSalvas: number;
}
