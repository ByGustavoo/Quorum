import type { ComponentType } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { progresso, usePasso } from './animacao';
import { Abertura } from './cenas/Abertura';
import { Acesso } from './cenas/Acesso';
import { Agendamentos } from './cenas/Agendamentos';
import { Alteracoes } from './cenas/Alteracoes';
import { Auditoria } from './cenas/Auditoria';
import { BackupHistorico } from './cenas/BackupHistorico';
import { BackupResumo } from './cenas/BackupResumo';
import { Comparacao } from './cenas/Comparacao';
import { Confianca } from './cenas/Confianca';
import { Configuracoes } from './cenas/Configuracoes';
import { Conexao } from './cenas/Conexao';
import { Consultas } from './cenas/Consultas';
import { Contas } from './cenas/Contas';
import { Dashboard } from './cenas/Dashboard';
import { Encerramento } from './cenas/Encerramento';
import { Exportacao } from './cenas/Exportacao';
import { Funcoes } from './cenas/Funcoes';
import { Gancho } from './cenas/Gancho';
import { Historico } from './cenas/Historico';
import { Indices } from './cenas/Indices';
import { Papeis } from './cenas/Papeis';
import { Permissoes } from './cenas/Permissoes';
import { Planos } from './cenas/Planos';
import { Resumo } from './cenas/Resumo';
import { Sessoes } from './cenas/Sessoes';
import { Tabelas } from './cenas/Tabelas';
import { Telas } from './cenas/Telas';
import { Visoes } from './cenas/Visoes';
import { Fundo } from './componentes/Fundo';
import { cenas, DURACAO_TOTAL, ordemCenas, PASSOS_POR_SEGUNDO } from './linhaDoTempo';
import { cores } from './tema';

const DURACAO_ESCURECER = 27;
import type { NomeCena } from './linhaDoTempo';

export const ARQUIVO_TRILHA = 'audio/trilha.wav';

const componentesCena: Record<NomeCena, ComponentType> = {
  abertura: Abertura,
  gancho: Gancho,
  acesso: Acesso,
  conexao: Conexao,
  dashboard: Dashboard,
  resumo: Resumo,
  exportacao: Exportacao,
  comparacao: Comparacao,
  consultas: Consultas,
  historico: Historico,
  planos: Planos,
  visoes: Visoes,
  indices: Indices,
  tabelas: Tabelas,
  funcoes: Funcoes,
  papeis: Papeis,
  sessoes: Sessoes,
  permissoes: Permissoes,
  alteracoes: Alteracoes,
  backupResumo: BackupResumo,
  backupHistorico: BackupHistorico,
  agendamentos: Agendamentos,
  contas: Contas,
  auditoria: Auditoria,
  configuracoes: Configuracoes,
  telas: Telas,
  confianca: Confianca,
  encerramento: Encerramento,
};

export function Apresentacao() {
  const { fps } = useVideoConfig();
  const quadrosPorPasso = fps / PASSOS_POR_SEGUNDO;
  const passo = usePasso();
  const escurecer = progresso(passo, DURACAO_TOTAL - DURACAO_ESCURECER, DURACAO_ESCURECER - 1);
  return (
    <AbsoluteFill style={{ textWrap: 'pretty' }}>
      <Fundo />
      {ordemCenas.map((nome) => {
        const Cena = componentesCena[nome];
        return (
          <Sequence key={nome} from={cenas[nome].inicio * quadrosPorPasso} durationInFrames={cenas[nome].duracao * quadrosPorPasso} name={nome}>
            <Cena />
          </Sequence>
        );
      })}
      {escurecer > 0 ? <AbsoluteFill style={{ background: cores.fundo, opacity: escurecer }} /> : null}
      <Audio src={staticFile(ARQUIVO_TRILHA)} />
    </AbsoluteFill>
  );
}
