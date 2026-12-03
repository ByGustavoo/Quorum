import type { AlterarPapelDTO } from '@/types/dto/usuario/alteracao/AlterarPapelDTO';
import type { ConcederParticipacaoDTO } from '@/types/dto/usuario/alteracao/ConcederParticipacaoDTO';
import type { ConcederPrivilegiosDTO } from '@/types/dto/usuario/alteracao/ConcederPrivilegiosDTO';
import type { ConfigurarPapelDTO } from '@/types/dto/usuario/alteracao/ConfigurarPapelDTO';
import type { CriarPapelDTO } from '@/types/dto/usuario/alteracao/CriarPapelDTO';
import type { DescreverPapelDTO } from '@/types/dto/usuario/alteracao/DescreverPapelDTO';
import type { ExcluirPapelDTO } from '@/types/dto/usuario/alteracao/ExcluirPapelDTO';
import type { PrivilegioPadraoOperacaoDTO } from '@/types/dto/usuario/alteracao/PrivilegioPadraoOperacaoDTO';
import type { RenomearPapelDTO } from '@/types/dto/usuario/alteracao/RenomearPapelDTO';
import type { RevogarParticipacaoDTO } from '@/types/dto/usuario/alteracao/RevogarParticipacaoDTO';
import type { RevogarPrivilegiosDTO } from '@/types/dto/usuario/alteracao/RevogarPrivilegiosDTO';

export type OperacaoDTO =
  | CriarPapelDTO
  | AlterarPapelDTO
  | RenomearPapelDTO
  | DescreverPapelDTO
  | ConfigurarPapelDTO
  | ExcluirPapelDTO
  | ConcederParticipacaoDTO
  | RevogarParticipacaoDTO
  | ConcederPrivilegiosDTO
  | RevogarPrivilegiosDTO
  | PrivilegioPadraoOperacaoDTO;
