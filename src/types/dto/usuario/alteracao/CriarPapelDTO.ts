import type { AtributosDoPapelDTO } from '@/types/dto/usuario/alteracao/AtributosDoPapelDTO';
import type { SenhaDaOperacaoDTO } from '@/types/dto/usuario/alteracao/SenhaDaOperacaoDTO';

export interface CriarPapelDTO {
  tipo: 'CRIAR_PAPEL';
  papel: string;
  atributos: AtributosDoPapelDTO;
  limiteConexoes: number | null;
  validadeSenha: string | null;
  senha: SenhaDaOperacaoDTO | null;
}
