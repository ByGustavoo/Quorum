import type { AtributosDoPapelDTO } from '@/types/dto/usuario/alteracao/AtributosDoPapelDTO';
import type { SenhaDaOperacaoDTO } from '@/types/dto/usuario/alteracao/SenhaDaOperacaoDTO';

export interface AlterarPapelDTO {
  tipo: 'ALTERAR_PAPEL';
  papel: string;
  atributos: Partial<AtributosDoPapelDTO>;
  limiteConexoes?: number | null;
  validadeSenha?: string | null;
  senha?: SenhaDaOperacaoDTO;
}
