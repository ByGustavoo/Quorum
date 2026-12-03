import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { destinoInicial, funcionalidades, telasPlanejadas } from '@/constants/navegacao';
import { LayoutAplicacao } from '@/layouts/LayoutAplicacao';
import { RotaAutenticada } from './RotaAutenticada';
import { RotaProtegida } from './RotaProtegida';
import { RotaVisitante } from './RotaVisitante';
import { caminhos } from './caminhos';

const LayoutAcesso = lazy(() => import('@/layouts/LayoutAcesso'));
const PaginaLogin = lazy(() => import('@/pages/autenticacao/PaginaLogin'));
const PaginaRecuperacaoSenha = lazy(() => import('@/pages/autenticacao/PaginaRecuperacaoSenha'));
const PaginaAtivarConta = lazy(() => import('@/pages/autenticacao/PaginaAtivarConta'));
const PaginaDashboard = lazy(() => import('@/pages/dashboard/PaginaDashboard'));
const PaginaResumoRelatorio = lazy(() => import('@/pages/relatorio/PaginaResumoRelatorio'));
const PaginaExportacaoRelatorio = lazy(() => import('@/pages/relatorio/PaginaExportacaoRelatorio'));
const PaginaComparacaoRelatorio = lazy(() => import('@/pages/relatorio/PaginaComparacaoRelatorio'));
const PaginaTodasConsultas = lazy(() => import('@/pages/consulta/PaginaTodasConsultas'));
const PaginaHistoricoConsulta = lazy(() => import('@/pages/consulta/PaginaHistoricoConsulta'));
const PaginaPlanosExecucao = lazy(() => import('@/pages/consulta/PaginaPlanosExecucao'));
const PaginaVisoes = lazy(() => import('@/pages/objeto/PaginaVisoes'));
const PaginaIndices = lazy(() => import('@/pages/objeto/PaginaIndices'));
const PaginaTabelas = lazy(() => import('@/pages/objeto/PaginaTabelas'));
const PaginaFuncoes = lazy(() => import('@/pages/objeto/PaginaFuncoes'));
const PaginaPapeis = lazy(() => import('@/pages/usuario/PaginaPapeis'));
const PaginaSessoes = lazy(() => import('@/pages/usuario/PaginaSessoes'));
const PaginaPermissoes = lazy(() => import('@/pages/usuario/PaginaPermissoes'));
const PaginaAlteracoes = lazy(() => import('@/pages/usuario/PaginaAlteracoes'));
const PaginaBackupResumo = lazy(() => import('@/pages/backup/PaginaBackupResumo'));
const PaginaBackupHistorico = lazy(() => import('@/pages/backup/PaginaBackupHistorico'));
const PaginaBackupAgendamentos = lazy(() => import('@/pages/backup/PaginaBackupAgendamentos'));
const PaginaAdministracaoUsuarios = lazy(() => import('@/pages/administracao/PaginaAdministracaoUsuarios'));
const PaginaAdministracaoAuditoria = lazy(() => import('@/pages/auditoria/PaginaAdministracaoAuditoria'));
const PaginaFuncionalidadePlanejada = lazy(() => import('@/pages/planejada/PaginaFuncionalidadePlanejada'));
const PaginaConfiguracoes = lazy(() => import('@/pages/configuracao/PaginaConfiguracoes'));
const PaginaNaoEncontrada = lazy(() => import('@/pages/erro/PaginaNaoEncontrada'));

export function RotasAplicacao() {
  return (
    <Routes>
      <Route element={<RotaVisitante />}>
        <Route
          element={
            <Suspense fallback={null}>
              <LayoutAcesso />
            </Suspense>
          }
        >
          <Route path={caminhos.login} element={<PaginaLogin />} />
          <Route path={caminhos.recuperarSenha} element={<PaginaRecuperacaoSenha />} />
        </Route>
      </Route>

      <Route
        element={
          <Suspense fallback={null}>
            <LayoutAcesso />
          </Suspense>
        }
      >
        <Route path={caminhos.ativarConta} element={<PaginaAtivarConta />} />
      </Route>

      <Route element={<RotaAutenticada />}>
        <Route element={<RotaProtegida />}>
          <Route element={<LayoutAplicacao />}>
            <Route path={caminhos.inicio} element={<Navigate to={caminhos.dashboard} replace />} />
            <Route path={caminhos.dashboard} element={<PaginaDashboard />} />
            <Route path={caminhos.relatoriosResumo} element={<PaginaResumoRelatorio />} />
            <Route path={caminhos.relatoriosExportacao} element={<PaginaExportacaoRelatorio />} />
            <Route path={caminhos.relatoriosComparacao} element={<PaginaComparacaoRelatorio />} />
            <Route path={caminhos.consultasTodas} element={<PaginaTodasConsultas />} />
            <Route path={caminhos.consultasHistorico} element={<PaginaHistoricoConsulta />} />
            <Route path={caminhos.consultasPlanos} element={<PaginaPlanosExecucao />} />
            <Route path={caminhos.objetosVisoes} element={<PaginaVisoes />} />
            <Route path={caminhos.objetosIndices} element={<PaginaIndices />} />
            <Route path={caminhos.objetosTabelas} element={<PaginaTabelas />} />
            <Route path={caminhos.objetosFuncoes} element={<PaginaFuncoes />} />
            <Route path={caminhos.usuariosPapeis} element={<PaginaPapeis />} />
            <Route path={caminhos.usuariosSessoes} element={<PaginaSessoes />} />
            <Route path={caminhos.usuariosPermissoes} element={<PaginaPermissoes />} />
            <Route path={caminhos.usuariosAlteracoes} element={<PaginaAlteracoes />} />
            <Route path={caminhos.backupResumo} element={<PaginaBackupResumo />} />
            <Route path={caminhos.backupHistorico} element={<PaginaBackupHistorico />} />
            <Route path={caminhos.backupAgendamentos} element={<PaginaBackupAgendamentos />} />
            <Route path={caminhos.administracaoUsuarios} element={<PaginaAdministracaoUsuarios />} />
            <Route path={caminhos.administracaoAuditoria} element={<PaginaAdministracaoAuditoria />} />
            <Route path={caminhos.administracao} element={<Navigate to={caminhos.administracaoUsuarios} replace />} />
            {funcionalidades.map((funcionalidade) => (
              <Route
                key={funcionalidade.destino}
                path={funcionalidade.destino}
                element={<Navigate to={destinoInicial(funcionalidade)} replace />}
              />
            ))}
            {funcionalidades.flatMap((funcionalidade) =>
              telasPlanejadas(funcionalidade).map((tela) => (
                <Route
                  key={tela.destino}
                  path={tela.destino}
                  element={<PaginaFuncionalidadePlanejada funcionalidade={funcionalidade} tela={tela} />}
                />
              )),
            )}
            <Route path={caminhos.configuracoes} element={<PaginaConfiguracoes />} />
          </Route>
        </Route>
      </Route>

      <Route
        path="*"
        element={
          <Suspense fallback={null}>
            <PaginaNaoEncontrada />
          </Suspense>
        }
      />
    </Routes>
  );
}
