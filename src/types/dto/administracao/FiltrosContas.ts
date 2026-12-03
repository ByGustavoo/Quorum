import type { FiltroSituacaoConta } from '@/types/dto/administracao/FiltroSituacaoConta';
import type { PerfilConta } from '@/types/enums/PerfilConta';

export interface FiltrosContas {
  busca: string;
  perfil: PerfilConta | null;
  situacao: FiltroSituacaoConta | null;
  pagina: number;
}
