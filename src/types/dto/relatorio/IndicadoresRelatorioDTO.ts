export interface IndicadoresRelatorioDTO {
  totalConsultas: number;
  variacaoTotalConsultas: number | null;
  tempoMedioMs: number;
  variacaoTempoMedio: number | null;
  consultasLentas: number;
  consultasDistintas: number;
  picoConexoes: number;
  instantePicoConexoes: string | null;
  limiteConexoes: number;
}
