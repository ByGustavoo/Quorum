import type { PapelDasSessoesDTO } from '@/types/dto/usuario/sessao/PapelDasSessoesDTO';
import type { SessaoDTO } from '@/types/dto/usuario/sessao/SessaoDTO';

export interface ListaSessoesDTO {
  geradoEm: string;
  bancoDaConexao: string;
  limiteConexoes: number;
  limiteOciosoEmTransacao: string | null;
  papeis: PapelDasSessoesDTO[];
  sessoes: SessaoDTO[];
}
