import type { AlvoDaConcessaoDTO } from '@/types/dto/usuario/alteracao/AlvoDaConcessaoDTO';
import type { Privilegio } from '@/types/enums/Privilegio';

export interface ConcederPrivilegiosDTO {
  tipo: 'CONCEDER';
  alvo: AlvoDaConcessaoDTO;
  beneficiario: string;
  privilegios: Privilegio[];
  colunas: string[] | null;
  repassavel: boolean;
}
