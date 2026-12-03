import type { FuncaoDoDonoDTO } from '@/types/dto/usuario/papel/FuncaoDoDonoDTO';
import type { TipoObjetoDoPapel } from '@/types/enums/TipoObjetoDoPapel';

export interface ObjetoDoPapelDTO {
  tipo: TipoObjetoDoPapel;
  id: string;
  esquema: string;
  nome: string;
  funcao: FuncaoDoDonoDTO | null;
}
