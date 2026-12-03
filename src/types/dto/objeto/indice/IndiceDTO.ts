import type { TabelaDoIndiceDTO } from '@/types/dto/objeto/indice/TabelaDoIndiceDTO';
import type { UsoDoIndiceDTO } from '@/types/dto/objeto/indice/UsoDoIndiceDTO';
import type { MetodoIndice } from '@/types/enums/MetodoIndice';
import type { RestricaoIndice } from '@/types/enums/RestricaoIndice';

export interface IndiceDTO {
  id: string;
  esquema: string;
  nome: string;
  tabela: TabelaDoIndiceDTO;
  metodo: MetodoIndice;
  colunas: string[];
  incluidas: string[];
  predicado: string | null;
  unico: boolean;
  restricao: RestricaoIndice | null;
  valido: boolean;
  definicao: string;
  tamanhoBytes: number;
  leituras: number;
  linhasLidas: number;
  observadoDesde: string;
  funcoes: string[];
  usos: UsoDoIndiceDTO[];
}
