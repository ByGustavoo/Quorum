import type { ObjetoDoPapelDTO } from '@/types/dto/usuario/papel/ObjetoDoPapelDTO';
import type { ParticipacaoDTO } from '@/types/dto/usuario/papel/ParticipacaoDTO';
import type { MetodoSenha } from '@/types/enums/MetodoSenha';

export interface PapelDTO {
  nome: string;
  descricao: string | null;
  inicial: boolean;
  login: boolean;
  superusuario: boolean;
  criaBancos: boolean;
  criaPapeis: boolean;
  replicacao: boolean;
  ignoraRls: boolean;
  herda: boolean;
  limiteConexoes: number | null;
  validadeSenha: string | null;
  metodoSenha: MetodoSenha | null;
  configuracoes: string[];
  membroDe: ParticipacaoDTO[];
  membros: ParticipacaoDTO[];
  sessoes: number;
  ociosasEmTransacao30Dias: number;
  vistoPorUltimo: string | null;
  observadoDesde: string;
  objetos: ObjetoDoPapelDTO[];
}
