import type { Privilegio } from '@/types/enums/Privilegio';

export interface ConcessaoDTO {
  beneficiario: string;
  privilegio: Privilegio;
  concedente: string;
  repassavel: boolean;
  colunas: string[] | null;
}
