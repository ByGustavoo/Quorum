import type { AlvoDaConcessaoDTO } from '@/types/dto/usuario/alteracao/AlvoDaConcessaoDTO';
import type { Privilegio } from '@/types/enums/Privilegio';

export interface RevogarPrivilegiosDTO {
  tipo: 'REVOGAR';
  alvo: AlvoDaConcessaoDTO;
  beneficiario: string;
  privilegios: Privilegio[];
  colunas: string[] | null;
  soRepasse: boolean;
  concedentes: string[];
  cascata: boolean;
}
