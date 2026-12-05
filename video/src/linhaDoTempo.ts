export const PASSOS_POR_SEGUNDO = 30;
export const LARGURA = 1920;
export const ALTURA = 1080;
export const PASSOS_POR_BATIDA = 12;
export const SOBREPOSICAO = 12;
export const PASSOS_POR_LETRA = 2;

const inicios = {
  abertura: 0,
  gancho: 108,
  acesso: 300,
  conexao: 444,
  dashboard: 612,
  resumo: 840,
  exportacao: 996,
  comparacao: 1176,
  consultas: 1320,
  historico: 1476,
  planos: 1632,
  visoes: 1824,
  indices: 1968,
  tabelas: 2112,
  funcoes: 2256,
  papeis: 2400,
  sessoes: 2556,
  permissoes: 2724,
  alteracoes: 2880,
  backupResumo: 3012,
  backupHistorico: 3168,
  agendamentos: 3300,
  contas: 3432,
  auditoria: 3576,
  configuracoes: 3708,
  telas: 3852,
  confianca: 4008,
  encerramento: 4152,
} as const;

export const DURACAO_TOTAL = 4272;

export type NomeCena = keyof typeof inicios;

const ordem = Object.keys(inicios) as NomeCena[];

export const cenas = Object.fromEntries(
  ordem.map((nome, indice) => {
    const proxima = ordem[indice + 1];
    const fim = proxima ? inicios[proxima] + SOBREPOSICAO : DURACAO_TOTAL;
    return [nome, { inicio: inicios[nome], duracao: fim - inicios[nome] }];
  }),
) as Record<NomeCena, { inicio: number; duracao: number }>;

export const ordemCenas = ordem;

export const abertura = {
  linhaFundo: 0,
  pontos: [10, 14, 18, 22, 26],
  destaque: 38,
  nome: 46,
  intervaloLetras: 2.5,
  legenda: 70,
} as const;

export const SERIE_GANCHO = [39.6, 40.2, 39.4, 40.5, 39.9, 39.2, 40.3, 40.9, 39.8, 40, 40.6, 39.8, 40.1, 39.5, 40.4, 41, 43.1, 50.4, 71.5, 101] as const;
export const INDICE_PICO_GANCHO = 19;

export const gancho = {
  titulo: 4,
  grafico: 22,
  duracaoGrafico: 40,
  alerta: 58,
  rastreio: 84,
  duracaoRastreio: 18,
  origem: 100,
  metricas: [112, 116, 120],
  conclusao: 144,
} as const;

export const EMAIL_DEMONSTRACAO = 'demo@quorum.local';
export const TAMANHO_SENHA = 11;

export const acesso = {
  titulo: 6,
  cartao: 10,
  email: 26,
  senha: 66,
  clique: 96,
  sucesso: 110,
} as const;

export function passoDaLetraEmail(indice: number): number {
  return acesso.email + indice * 2;
}

export function passoDaLetraSenha(indice: number): number {
  return acesso.senha + indice * 2;
}

export const URL_CONEXAO = 'postgres://postgres@db.empresa.com:5432/loja';

export const conexao = {
  titulo: 6,
  cartao: 10,
  abrirUrl: 30,
  colar: 48,
  campos: [60, 64, 68, 72],
  clique: 96,
  sucesso: 108,
  notificacao: 108,
} as const;

export const dashboard = {
  titulo: 4,
  janela: 14,
  duracaoJanela: 40,
  pontos: 30,
  indicadores: [24, 28, 32, 36],
  contagem: 26,
  duracaoContagem: 30,
  grafico: 40,
  duracaoGrafico: 42,
  foco: 88,
  clique: 132,
  troca: 134,
  duracaoTroca: 24,
  foco7: 178,
} as const;

export const resumo = {
  titulo: 6,
  cartao: 10,
  destaques: [22, 28, 34, 40],
  barras: 48,
  intervaloBarras: 3,
  duracaoBarra: 18,
  pico: 72,
  cliqueMes: 0,
} as const;

export const exportacao = {
  titulo: 6,
  cartao: 10,
  blocos: [36, 52, 68, 84],
  formato: 102,
  linhas: 108,
  intervaloLinhas: 3,
  clique: 140,
  sucesso: 154,
} as const;

export const comparacao = {
  titulo: 6,
  cartao: 10,
  periodos: [16, 22],
  troca: 30,
  indicadores: [34, 38, 42, 46],
  barras: 50,
  intervaloBarras: 3,
  duracaoBarra: 18,
} as const;

export const consultas = {
  titulo: 6,
  cartao: 10,
  linhas: [18, 21, 24, 27, 30, 33, 36],
  clique: 80,
  filtro: 96,
  duracaoFiltro: 18,
} as const;

export const historico = {
  titulo: 6,
  cartao: 10,
  indicadores: [18, 22, 26, 30],
  contagem: 20,
  duracaoContagem: 26,
  barras: 34,
  intervaloBarras: 1.2,
  duracaoBarra: 14,
  linha: 46,
  duracaoLinha: 34,
  pico: 84,
} as const;

export const COMANDO_INDICE = 'CREATE INDEX CONCURRENTLY usuarios_lower_email_idx ON usuarios (lower(email));';

export const planos = {
  titulo: 6,
  cartao: 10,
  indicadores: [18, 22, 26, 30],
  etapa: 36,
  barra: 40,
  duracaoBarra: 22,
  linhas: [48, 52, 56],
  diagnostico: [66, 72],
  sugestao: 84,
  comando: 92,
  duracaoComando: 26,
  clique: 144,
} as const;

export const visoes = {
  titulo: 6,
  cartao: 10,
  frescor: [18, 22, 26],
  leituras: [30, 33, 36, 39, 42, 45, 48],
  duracaoBarra: 20,
  ponto: 72,
} as const;

export const indices = {
  titulo: 6,
  cartao: 10,
  total: 16,
  segmentos: [22, 28, 34, 40, 46],
  duracaoSegmento: 14,
  inutil: 56,
  pontos: [72, 80],
} as const;

export const tabelas = {
  titulo: 6,
  cartao: 10,
  total: 16,
  linhas: [20, 24, 28, 32, 36, 40, 44],
  duracaoBarra: 18,
  ponto: 72,
  medidor: 78,
  duracaoMedidor: 24,
} as const;

export const funcoes = {
  titulo: 6,
  cartao: 10,
  total: 16,
  linhas: [22, 27, 32, 37, 42],
  duracaoBarra: 18,
  risco: 76,
} as const;

export const papeis = {
  titulo: 6,
  cartao: 10,
  contadores: [16, 20, 24, 28],
  grupos: [30, 40, 48, 54, 60],
  intervaloMembros: 3,
  sessoes: 76,
} as const;

export const sessoes = {
  titulo: 6,
  cartao: 10,
  contagem: 16,
  duracaoContagem: 34,
  segmentos: [18, 28, 38, 48],
  cadeia: [48, 60, 72, 80],
  linha: 52,
  duracaoLinha: 30,
  alerta: 96,
} as const;

export const permissoes = {
  titulo: 6,
  cartao: 10,
  campos: [18, 22, 26],
  privilegio: 40,
  revisar: 60,
  revisao: 66,
  comando: 74,
  confirmar: 100,
  sucesso: 112,
  notificacao: 112,
} as const;

export const alteracoes = {
  titulo: 6,
  cartao: 10,
  itens: [18, 24, 30, 36, 42],
} as const;

export const backupResumo = {
  titulo: 6,
  cartao: 10,
  indicadores: [16, 19, 22, 25, 28, 31],
  clique: 48,
  acompanhamento: 54,
  progresso: 60,
  duracaoProgresso: 44,
  concluido: 108,
} as const;

export const backupHistorico = {
  titulo: 6,
  cartao: 10,
  linhas: [18, 21, 24, 27, 30, 33, 36],
} as const;

export const agendamentos = {
  titulo: 6,
  cartao: 10,
  linhas: [18, 22, 26, 30, 34],
  clique: 72,
} as const;

export const contas = {
  titulo: 6,
  cartao: 10,
  perfis: [18, 24, 30],
  duracaoBarra: 20,
  contas: [44, 50],
} as const;

export const auditoria = {
  titulo: 6,
  cartao: 10,
  eventos: [18, 22, 26, 30, 34, 38],
  novo: 72,
} as const;

export const configuracoes = {
  titulo: 6,
  cartao: 10,
  paineis: [16, 22],
  cliqueClaro: 48,
  cliqueEscuro: 96,
  duracaoTema: 14,
} as const;

export const telas = {
  titulo: 6,
  cartao: 10,
  desligar: 60,
  religar: 108,
  duracaoMenu: 14,
} as const;

export const confianca = {
  titulo: 4,
  selos: [20, 25, 30, 35, 40],
  rodape: 52,
} as const;

export const encerramento = {
  marca: 12,
  nome: 22,
  slogan: 34,
  fechoSlogan: 50,
} as const;
