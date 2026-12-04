import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  abertura,
  acesso,
  agendamentos,
  alteracoes,
  auditoria,
  backupHistorico,
  backupResumo,
  cenas,
  comparacao,
  confianca,
  configuracoes,
  conexao,
  consultas,
  contas,
  dashboard,
  DURACAO_TOTAL,
  EMAIL_DEMONSTRACAO,
  encerramento,
  exportacao,
  funcoes,
  gancho,
  historico,
  indices,
  ordemCenas,
  papeis,
  passoDaLetraEmail,
  passoDaLetraSenha,
  PASSOS_POR_BATIDA,
  PASSOS_POR_SEGUNDO,
  permissoes,
  planos,
  resumo,
  sessoes,
  tabelas,
  telas,
  TAMANHO_SENHA,
  visoes,
} from '../src/linhaDoTempo.ts';
import type { NomeCena } from '../src/linhaDoTempo.ts';
import {
  adsr,
  atrasoPingPong,
  decibeis,
  deDecibeis,
  Faixa,
  finalizar,
  medirPico,
  medirRms,
  nota,
  passaAlta,
  passaBaixa,
  percussivo,
  reverberar,
  swellReverso,
  TAXA,
  tocarBumbo,
  tocarCliqueBotao,
  tocarGrave,
  tocarPad,
  tocarPluck,
  tocarSeno,
  tocarTecla,
  tocarToque,
} from './sintese.ts';

const DURACAO = DURACAO_TOTAL / PASSOS_POR_SEGUNDO;
const BATIDA = PASSOS_POR_BATIDA / PASSOS_POR_SEGUNDO;
const AMOSTRAS = Math.ceil(DURACAO * TAXA);
const RMS_MUSICA_DB = -24;

function segundos(cena: NomeCena, passoLocal: number): number {
  return (cenas[cena].inicio + passoLocal) / PASSOS_POR_SEGUNDO;
}

const inicioCena = (cena: NomeCena) => segundos(cena, 0);

const entradaMusica = inicioCena('acesso');
const saidaMusica = inicioCena('planos');
const retornoMusica = inicioCena('visoes');
const inicioConstrucao = inicioCena('confianca') + 5 * BATIDA;
const final = segundos('encerramento', encerramento.marca);

type Padrao = 'SUBINDO' | 'ONDA' | 'QUEBRADO';

interface Acorde {
  inicio: number;
  baixo: string | null;
  pad: readonly string[];
  padrao: Padrao;
  notasPorBatida: 0 | 1 | 2 | 4;
  oitava?: 1 | 2;
  baixoPulsante?: boolean;
}

type Par = [Omit<Acorde, 'inicio'>, Omit<Acorde, 'inicio'>];

const F_SUBINDO = { baixo: 'F1', pad: ['A3', 'C4', 'F4', 'G4'], padrao: 'SUBINDO', notasPorBatida: 2, baixoPulsante: true } as const;
const C_ONDA = { baixo: 'C2', pad: ['G3', 'C4', 'E4', 'A4'], padrao: 'ONDA', notasPorBatida: 2, baixoPulsante: true } as const;
const C_QUEBRADO = { baixo: 'C2', pad: ['G3', 'C4', 'E4', 'A4'], padrao: 'QUEBRADO', notasPorBatida: 2, baixoPulsante: true } as const;
const DM_QUEBRADO = { baixo: 'D2', pad: ['D4', 'F4', 'A4', 'C5'], padrao: 'QUEBRADO', notasPorBatida: 1, oitava: 2, baixoPulsante: true } as const;
const BB_ONDA = { baixo: 'Bb1', pad: ['Bb3', 'D4', 'F4', 'A4'], padrao: 'ONDA', notasPorBatida: 1, oitava: 2, baixoPulsante: true } as const;
const BB_SUBINDO = { baixo: 'Bb1', pad: ['Bb3', 'C4', 'D4', 'F4'], padrao: 'SUBINDO', notasPorBatida: 2, oitava: 2, baixoPulsante: true } as const;
const C_ONDA_ALTO = { baixo: 'C2', pad: ['G3', 'C4', 'E4', 'G4'], padrao: 'ONDA', notasPorBatida: 2, oitava: 2, baixoPulsante: true } as const;
const C_SUBINDO_ALTO = { baixo: 'C2', pad: ['G3', 'C4', 'E4', 'G4'], padrao: 'SUBINDO', notasPorBatida: 1, oitava: 2, baixoPulsante: true } as const;

const ciclo: Par[] = [
  [F_SUBINDO, C_ONDA],
  [DM_QUEBRADO, BB_ONDA],
  [BB_SUBINDO, C_ONDA_ALTO],
  [F_SUBINDO, C_QUEBRADO],
  [BB_ONDA, C_SUBINDO_ALTO],
  [DM_QUEBRADO, BB_ONDA],
];

const CENAS_COM_MUSICA = ordemCenas.filter((cena) => {
  const inicio = inicioCena(cena);
  return inicio >= entradaMusica && inicio < inicioCena('confianca') && cena !== 'planos';
});

const acordes: Acorde[] = [
  ...CENAS_COM_MUSICA.flatMap((cena, indice) => {
    const inicio = inicioCena(cena);
    const proxima = ordemCenas[ordemCenas.indexOf(cena) + 1];
    const fim = proxima ? inicioCena(proxima) : DURACAO;
    const [primeiro, segundo] = ciclo[indice % ciclo.length] as Par;
    const meio = inicio + Math.round((fim - inicio) / BATIDA / 2) * BATIDA;
    return [
      { ...primeiro, inicio },
      { ...segundo, inicio: meio },
    ];
  }),
  { inicio: saidaMusica, baixo: null, pad: [], padrao: 'SUBINDO' as const, notasPorBatida: 0 as const },
  { inicio: inicioCena('confianca'), baixo: 'D2', pad: ['D4', 'F4', 'A4', 'C5'], padrao: 'QUEBRADO' as const, notasPorBatida: 1 as const, oitava: 2 as const },
  { inicio: inicioConstrucao, baixo: 'C2', pad: ['E4', 'G4', 'C5', 'D5'], padrao: 'SUBINDO' as const, notasPorBatida: 4 as const },
  { inicio: final, baixo: 'F1', pad: ['A4', 'C5', 'E5', 'G5'], padrao: 'SUBINDO' as const, notasPorBatida: 0 as const },
].sort((a, b) => a.inicio - b.inicio);

const ordensPadrao: Record<Padrao, number[]> = {
  SUBINDO: [0, 1, 2, 3, 2, 3, 1, 2],
  ONDA: [0, 2, 1, 3, 2, 1, 3, 1],
  QUEBRADO: [3, 1, 2, 0, 2, 1, 3, 2],
};

const fimDe = (indice: number) => acordes[indice + 1]?.inicio ?? DURACAO;

const pad = new Faixa(AMOSTRAS);
const brilhoPad = new Faixa(AMOSTRAS);
const baixo = new Faixa(AMOSTRAS);
const bateria = new Faixa(AMOSTRAS);
const arpejo = new Faixa(AMOSTRAS);
const efeitos = new Faixa(AMOSTRAS);
const efeitosSecos = new Faixa(AMOSTRAS);
const teclado = new Faixa(AMOSTRAS);

acordes.forEach((acorde, indice) => {
  const inicio = acorde.inicio;
  const fim = fimDe(indice);
  const duracao = fim - inicio;
  const ehFinal = inicio >= final;
  acorde.pad.forEach((nome, posicao) => {
    tocarPad({
      faixa: pad,
      inicio,
      duracao: duracao + 1.2,
      frequencia: nota(nome),
      envelope: adsr(0.35, duracao, ehFinal ? 1.2 : 0.8),
      ganho: ehFinal ? 0.04 : 0.034,
      panorama: (posicao / 3) * 0.8 - 0.4,
      brilho: ehFinal ? 2.4 : 1.7,
    });
    tocarSeno({
      faixa: brilhoPad,
      inicio,
      duracao: duracao + 1.2,
      frequencia: () => nota(nome) * 2,
      harmonicos: [
        [1, 1],
        [2, 0.25],
      ],
      envelope: adsr(0.6, duracao, ehFinal ? 1.2 : 0.8),
      ganho: ehFinal ? 0.014 : 0.008,
      panorama: 0.5 - posicao / 3,
    });
  });
  if (!acorde.baixo) return;
  const frequenciaBaixo = nota(acorde.baixo) * 2;
  const harmonicosBaixo: [number, number][] = [
    [1, 1],
    [2, 0.5],
    [3, 0.2],
    [4, 0.08],
  ];
  tocarSeno({ faixa: baixo, inicio, duracao: duracao + 0.3, frequencia: () => frequenciaBaixo / 2, envelope: adsr(0.08, duracao - 0.05, 0.3), ganho: 0.05 });
  if (acorde.baixoPulsante) {
    for (let tempo = inicio; tempo < fim - 0.01; tempo += BATIDA / 2) {
      tocarSeno({ faixa: baixo, inicio: tempo, duracao: BATIDA / 2 + 0.05, frequencia: () => frequenciaBaixo, harmonicos: harmonicosBaixo, envelope: percussivo(0.006, 0.12), ganho: 0.12 });
    }
  } else {
    tocarSeno({ faixa: baixo, inicio, duracao: duracao + 0.3, frequencia: () => frequenciaBaixo, harmonicos: harmonicosBaixo, envelope: adsr(0.05, duracao - 0.05, 0.3, 0.85), ganho: ehFinal ? 0.1 : 0.08 });
  }
});

const batidasBumbo: number[] = [];
function tocarBatida(tempo: number, ganho: number): void {
  tocarBumbo(bateria, tempo, ganho);
  batidasBumbo.push(tempo);
}
const respiros: NomeCena[] = ['resumo', 'papeis', 'backupResumo'];
for (let tempo = entradaMusica, indice = 0; tempo < saidaMusica - 0.01; tempo += 2 * BATIDA, indice += 1) {
  const noAcesso = tempo < inicioCena('dashboard') - 0.01;
  if (!noAcesso || indice % 2 === 0) tocarBatida(tempo, noAcesso ? 0.26 : 0.36);
}
for (let tempo = retornoMusica, indice = 0; tempo < inicioCena('confianca') - 0.01; tempo += 2 * BATIDA, indice += 1) {
  const respiro = respiros.some((cena) => tempo >= inicioCena(cena) - 0.01 && tempo < inicioCena(cena) + 6 * BATIDA);
  if (!respiro || indice % 2 === 0) tocarBatida(tempo, 0.36);
}
for (let tempo = inicioConstrucao; tempo < final - 0.01; tempo += BATIDA) {
  tocarBatida(tempo, 0.2 + 0.18 * ((tempo - inicioConstrucao) / (final - inicioConstrucao)));
}
tocarBatida(final, 0.3);

acordes.forEach((acorde, indice) => {
  const fim = Math.min(fimDe(indice), final);
  if (acorde.notasPorBatida === 0 || fim <= acorde.inicio) return;
  const ordem = ordensPadrao[acorde.padrao];
  const subdivisao = BATIDA / acorde.notasPorBatida;
  const passos = Math.round((fim - acorde.inicio) / subdivisao);
  const construcao = acorde.inicio >= inicioConstrucao;
  for (let passo = 0; passo < passos; passo += 1) {
    const nome = acorde.pad[ordem[passo % ordem.length] ?? 0] ?? acorde.pad[0] ?? 'A4';
    const crescendo = construcao ? 0.45 + 0.75 * (passo / passos) : 1;
    const acento = passo % acorde.notasPorBatida === 0 ? 1 : 0.7;
    const densidade = acorde.notasPorBatida === 4 ? 0.6 : acorde.notasPorBatida === 1 ? 1.15 : 1;
    tocarPluck({
      faixa: arpejo,
      inicio: acorde.inicio + passo * subdivisao,
      duracao: 0.5,
      frequencia: nota(nome) * 2 * (acorde.oitava ?? 1),
      envelope: percussivo(0.003, acorde.notasPorBatida === 1 ? 0.3 : 0.16),
      ganho: 0.075 * acento * crescendo * densidade,
      panorama: passo % 2 === 0 ? -0.3 : 0.3,
    });
  }
});

swellReverso(pad, entradaMusica, [nota('F4'), nota('C5'), nota('A5')], 1.4, 0.05);
swellReverso(pad, retornoMusica, [nota('Bb3'), nota('F4'), nota('D5')], 1.2, 0.045);
swellReverso(pad, final, [nota('F4'), nota('C5'), nota('A5'), nota('E6')], 1.6, 0.05);

function automacaoFiltro(t: number): number {
  const pontos: [number, number][] = [
    [0, 1800],
    [entradaMusica, 3000],
    [inicioCena('dashboard'), 4200],
    [inicioCena('consultas'), 3600],
    [inicioCena('historico'), 4200],
    [saidaMusica, 1600],
    [retornoMusica, 4200],
    [inicioCena('papeis'), 3200],
    [inicioCena('sessoes'), 4200],
    [inicioCena('backupResumo'), 3400],
    [inicioCena('agendamentos'), 4200],
    [inicioCena('configuracoes'), 3000],
    [inicioCena('confianca'), 2600],
    [final, 8000],
    [DURACAO, 3500],
  ];
  for (let indice = 1; indice < pontos.length; indice += 1) {
    const [t1, v1] = pontos[indice] ?? [0, 0];
    const [t0, v0] = pontos[indice - 1] ?? [0, 0];
    if (t <= t1) return v0 * (v1 / v0) ** ((t - t0) / Math.max(t1 - t0, 1e-6));
  }
  return pontos[pontos.length - 1]?.[1] ?? 2000;
}
passaBaixa(pad, automacaoFiltro, 0.9);
passaBaixa(brilhoPad, automacaoFiltro, 0.7);
passaBaixa(arpejo, (t) => Math.min(automacaoFiltro(t) * 2.2, 14000), 0.7);

const bombeamento = new Float32Array(AMOSTRAS).fill(1);
for (const tempo of batidasBumbo) {
  const primeira = Math.floor(tempo * TAXA);
  for (let n = 0; n < Math.floor(0.4 * TAXA) && primeira + n < AMOSTRAS; n += 1) {
    bombeamento[primeira + n] = Math.min(bombeamento[primeira + n] ?? 1, 1 - 0.3 * Math.exp(-n / TAXA / 0.11));
  }
}
for (const faixa of [pad, brilhoPad, arpejo, baixo]) {
  for (let n = 0; n < AMOSTRAS; n += 1) {
    const fator = bombeamento[n] ?? 1;
    faixa.esquerda[n] = (faixa.esquerda[n] ?? 0) * fator;
    faixa.direita[n] = (faixa.direita[n] ?? 0) * fator;
  }
}

const ecoArpejo = atrasoPingPong(arpejo, BATIDA * 0.75, 0.38, 0.45);
const envioMusica = new Faixa(AMOSTRAS);
envioMusica.somarFaixa(pad, 0.3);
envioMusica.somarFaixa(brilhoPad, 0.5);
envioMusica.somarFaixa(arpejo, 0.45);
envioMusica.somarFaixa(ecoArpejo, 0.35);

const musica = new Faixa(AMOSTRAS);
for (const faixa of [pad, brilhoPad, baixo, bateria, arpejo, ecoArpejo]) musica.somarFaixa(faixa, 1);
musica.somarFaixa(reverberar(envioMusica, 0.88, 0.4), 3.2);

function volumeMusica(t: number): number {
  if (t < entradaMusica - 1.5) return 0;
  if (t < inicioCena('dashboard')) return 0.72;
  if (t < saidaMusica - 0.5) return 1;
  if (t < saidaMusica + 0.3) return 1 - (t - (saidaMusica - 0.5)) / 0.8;
  if (t < retornoMusica - 1.3) return 0;
  return 1;
}
for (let n = 0; n < AMOSTRAS; n += 1) {
  const fator = volumeMusica(n / TAXA) ** 2;
  musica.esquerda[n] = (musica.esquerda[n] ?? 0) * fator;
  musica.direita[n] = (musica.direita[n] ?? 0) * fator;
}
const ajusteMusica = deDecibeis(RMS_MUSICA_DB) / medirRms(musica, inicioCena('dashboard') + 0.5, saidaMusica - 0.5);

let semente = 29;
const aleatorio = () => {
  semente = (semente * 16807) % 2147483647;
  return semente / 2147483647;
};

function sinal(inicio: number, frequencias: number[], ganho: number, panorama: number, decaimento = 0.18): void {
  frequencias.forEach((frequencia, indice) =>
    tocarSeno({
      faixa: efeitos,
      inicio: inicio + indice * 0.07,
      duracao: decaimento * 5,
      frequencia: () => frequencia,
      harmonicos: [
        [1, 1],
        [2, 0.15],
      ],
      envelope: percussivo(0.008, decaimento),
      ganho,
      panorama,
    }),
  );
}

function confirmacao(inicio: number, notas: string[], panorama: number): void {
  sinal(inicio, notas.map(nota), 0.022, panorama, 0.16);
}

function clique(cena: NomeCena, passo: number, panorama = 0.15): void {
  tocarCliqueBotao(efeitosSecos, segundos(cena, passo), 0.2, panorama);
}

function toques(cena: NomeCena, passos: readonly number[], ganho: number, tom: number, panoramaInicial = -0.3, deslocamento = 0): void {
  passos.forEach((passo, indice) => {
    tocarToque(efeitosSecos, segundos(cena, passo + deslocamento), ganho + aleatorio() * ganho * 0.25, tom + indice * 0.06 + aleatorio() * 0.04, panoramaInicial + (indice % 4) * 0.2);
  });
}

function teclas(cena: NomeCena, quantidade: number, passoDaLetra: (indice: number) => number, ganho: number): void {
  for (let indice = 0; indice < quantidade; indice += 1) {
    tocarTecla(teclado, segundos(cena, passoDaLetra(indice)), ganho * (0.8 + aleatorio() * 0.35), aleatorio(), 0.1 + (aleatorio() - 0.5) * 0.25);
  }
}

function sucesso(cena: NomeCena, passo: number, panorama: number): void {
  sinal(segundos(cena, passo), [nota('G5'), nota('D6')], 0.018, panorama, 0.14);
}

abertura.pontos.forEach((passo, indice) => tocarToque(efeitosSecos, segundos('abertura', passo), 0.055, 0.95 + indice * 0.1, -0.4 + indice * 0.2));
tocarGrave(efeitos, segundos('abertura', abertura.destaque), 0.3, 1.6);
swellReverso(efeitos, segundos('abertura', abertura.destaque), [nota('A4'), nota('E5')], 0.5, 0.02);

tocarGrave(efeitos, segundos('gancho', gancho.alerta), 0.14, 0.9);
sinal(segundos('gancho', gancho.alerta), [nota('E5'), nota('C5')], 0.028, -0.2, 0.14);
tocarToque(efeitosSecos, segundos('gancho', gancho.rastreio), 0.05, 1.2, -0.1);
sinal(segundos('gancho', gancho.origem), [nota('C6'), nota('F6')], 0.024, 0.25, 0.2);
toques('gancho', gancho.metricas, 0.035, 1.25, 0.1);

teclas('acesso', EMAIL_DEMONSTRACAO.length, passoDaLetraEmail, 0.07);
teclas('acesso', TAMANHO_SENHA, passoDaLetraSenha, 0.065);
clique('acesso', acesso.clique, 0.25);
sucesso('acesso', acesso.sucesso, 0.25);

tocarToque(efeitosSecos, segundos('conexao', conexao.abrirUrl), 0.04, 1.1, -0.3);
tocarCliqueBotao(efeitosSecos, segundos('conexao', conexao.colar), 0.12, -0.3);
tocarToque(efeitosSecos, segundos('conexao', conexao.colar + 1), 0.04, 1.3, -0.3);
toques('conexao', conexao.campos, 0.04, 1.15, -0.35);
clique('conexao', conexao.clique, -0.2);
confirmacao(segundos('conexao', conexao.notificacao + 2), ['A5', 'E6'], -0.3);

toques('dashboard', dashboard.indicadores, 0.05, 1.05);
tocarToque(efeitosSecos, segundos('dashboard', dashboard.foco), 0.04, 1.35, 0.3);
clique('dashboard', dashboard.clique, 0.35);
tocarToque(efeitosSecos, segundos('dashboard', dashboard.troca + 6), 0.04, 1.2, 0.2);
tocarToque(efeitosSecos, segundos('dashboard', dashboard.foco7), 0.04, 1.45, 0.35);

toques('resumo', resumo.destaques, 0.04, 1.1, -0.35);
sinal(segundos('resumo', resumo.pico), [nota('C6'), nota('G5')], 0.02, -0.2, 0.16);

exportacao.blocos.forEach((passo, indice) => {
  tocarCliqueBotao(efeitosSecos, segundos('exportacao', passo), 0.17, 0.15 + indice * 0.03);
  tocarToque(efeitosSecos, segundos('exportacao', passo + 2), 0.03, 1.15 + indice * 0.07, 0.2);
});
clique('exportacao', exportacao.formato, 0.25);
clique('exportacao', exportacao.clique, 0.35);
sucesso('exportacao', exportacao.sucesso, 0.35);

toques('comparacao', comparacao.periodos, 0.05, 1, -0.4);
tocarToque(efeitosSecos, segundos('comparacao', comparacao.troca), 0.045, 1.4, -0.3);
toques('comparacao', comparacao.indicadores, 0.035, 1.15, -0.35);

toques('consultas', consultas.linhas.filter((_, indice) => indice % 2 === 0), 0.03, 1.05, 0.1);
clique('consultas', consultas.clique, 0.3);
sinal(segundos('consultas', consultas.filtro + 4), [nota('E5'), nota('C5')], 0.022, 0.3, 0.14);

toques('historico', historico.indicadores, 0.04, 1.1, -0.35);
sinal(segundos('historico', historico.pico), [nota('D6'), nota('A5')], 0.02, -0.25, 0.16);

toques('planos', planos.indicadores, 0.04, 1.05, 0.1);
tocarGrave(efeitos, segundos('planos', planos.barra + planos.duracaoBarra * 0.6), 0.08, 0.7);
toques('planos', planos.diagnostico, 0.035, 1.25, 0.2);
sinal(segundos('planos', planos.sugestao), [nota('C6'), nota('E6')], 0.022, 0.25, 0.16);
swellReverso(efeitos, segundos('planos', planos.comando + planos.duracaoComando), [nota('C5'), nota('G5')], 0.5, 0.008);
clique('planos', planos.clique, 0.35);
confirmacao(segundos('planos', planos.clique + 4), ['G5', 'C6'], 0.35);

toques('visoes', visoes.frescor, 0.04, 1, -0.4);
toques('visoes', visoes.leituras.filter((_, indice) => indice % 2 === 0), 0.03, 1.15, -0.3);
sinal(segundos('visoes', visoes.ponto), [nota('E5'), nota('A5')], 0.02, -0.1, 0.14);

toques('indices', indices.segmentos, 0.04, 1.05, 0.1);
sinal(segundos('indices', indices.inutil), [nota('E5'), nota('C5')], 0.022, 0.3, 0.14);
toques('indices', indices.pontos, 0.045, 1.2, 0.2);

toques('tabelas', tabelas.linhas.filter((_, indice) => indice % 2 === 0), 0.035, 1.05, -0.35);
sinal(segundos('tabelas', tabelas.ponto), [nota('D5'), nota('Bb4')], 0.024, -0.2, 0.16);

toques('funcoes', funcoes.linhas, 0.035, 1.1, 0.1);
sinal(segundos('funcoes', funcoes.risco), [nota('E5'), nota('C5')], 0.024, 0.3, 0.14);

toques('papeis', papeis.grupos, 0.045, 1.0, -0.35);
toques('papeis', papeis.contadores, 0.03, 1.3, -0.4);

toques('sessoes', sessoes.cadeia, 0.045, 0.95, 0.1);
tocarGrave(efeitos, segundos('sessoes', sessoes.alerta), 0.08, 0.8);
sinal(segundos('sessoes', sessoes.alerta), [nota('E5'), nota('C5')], 0.024, 0.2, 0.14);

clique('permissoes', permissoes.privilegio, -0.35);
clique('permissoes', permissoes.revisar, -0.2);
tocarToque(efeitosSecos, segundos('permissoes', permissoes.revisao + 2), 0.04, 1.3, -0.2);
clique('permissoes', permissoes.confirmar, -0.2);
sucesso('permissoes', permissoes.sucesso - 1, -0.2);
confirmacao(segundos('permissoes', permissoes.notificacao + 2), ['A5', 'D6'], -0.3);

toques('alteracoes', alteracoes.itens, 0.035, 1.05, 0.1);

toques('backupResumo', backupResumo.indicadores.filter((_, indice) => indice % 2 === 0), 0.035, 1.1, -0.35);
clique('backupResumo', backupResumo.clique, -0.1);
tocarToque(efeitosSecos, segundos('backupResumo', backupResumo.acompanhamento + 2), 0.04, 1.2, 0);
confirmacao(segundos('backupResumo', backupResumo.concluido), ['G5', 'C6'], 0.1);

toques('backupHistorico', backupHistorico.linhas.filter((_, indice) => indice % 2 === 0), 0.03, 1.05, 0.1);

toques('agendamentos', agendamentos.linhas, 0.03, 1.1, -0.35);
clique('agendamentos', agendamentos.clique, -0.1);
sinal(segundos('agendamentos', agendamentos.clique + 4), [nota('F5'), nota('C6')], 0.02, -0.1, 0.15);

toques('contas', contas.perfis, 0.045, 1.05, 0.1);

toques('auditoria', auditoria.eventos.filter((_, indice) => indice % 2 === 0), 0.03, 1.1, -0.35);
clique('auditoria', auditoria.novo - 2, -0.3);
tocarToque(efeitosSecos, segundos('auditoria', auditoria.novo + 2), 0.045, 1.35, -0.3);

clique('configuracoes', configuracoes.cliqueClaro, 0.1);
swellReverso(efeitos, segundos('configuracoes', configuracoes.cliqueClaro) + 0.45, [nota('E5'), nota('B5')], 0.4, 0.012);
clique('configuracoes', configuracoes.cliqueEscuro, 0.25);
tocarToque(efeitosSecos, segundos('configuracoes', configuracoes.cliqueEscuro + 2), 0.035, 0.85, 0.25);

clique('telas', telas.desligar, -0.2);
tocarToque(efeitosSecos, segundos('telas', telas.desligar + 6), 0.035, 0.85, -0.3);
clique('telas', telas.religar, -0.2);
sinal(segundos('telas', telas.religar + 6), [nota('F5'), nota('C6')], 0.018, -0.3, 0.14);

toques('confianca', confianca.selos, 0.05, 1.0, -0.4);

tocarGrave(efeitos, final, 0.28, 2.2);
sinal(segundos('encerramento', encerramento.fechoSlogan), [nota('C6'), nota('A6')], 0.022, 0.2, 0.7);

const envioEfeitos = new Faixa(AMOSTRAS);
envioEfeitos.somarFaixa(efeitos, 0.6);
envioEfeitos.somarFaixa(efeitosSecos, 0.12);

const mestre = new Faixa(AMOSTRAS);
mestre.somarFaixa(musica, ajusteMusica);
mestre.somarFaixa(efeitos, 1);
mestre.somarFaixa(efeitosSecos, 1);
mestre.somarFaixa(reverberar(envioEfeitos, 0.82, 0.45), 3);
passaBaixa(teclado, () => 2600, 0.6);
mestre.somarFaixa(teclado, 1);
passaAlta(mestre, 35, 0.7);

const destino = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio', 'trilha.wav');
mkdirSync(dirname(destino), { recursive: true });
console.log(`Música: ${RMS_MUSICA_DB} dB RMS no corpo. Pico antes do limitador: ${decibeis(medirPico(mestre)).toFixed(1)} dB`);
writeFileSync(destino, finalizar(mestre, 0.89, 1.4));
console.log(`Trilha gerada: ${destino} (${DURACAO.toFixed(2)} s)`);
