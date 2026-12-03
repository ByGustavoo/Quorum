export interface EdicaoConexaoDTO {
  nome: string | null;
  host: string;
  porta: number;
  banco: string;
  usuario: string;
  senha: string | null;
}
