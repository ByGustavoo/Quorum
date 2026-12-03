import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { CabecalhoAcesso } from '@/components/login/CabecalhoAcesso';
import { FormularioAcesso } from '@/components/login/FormularioAcesso';
import type { AvisoSenhaRedefinida } from '@/components/login/FormularioAcesso';
import { focarCampoAcesso, selecionarCampoAcesso } from '@/components/login/identificadores';
import { ambiente } from '@/constants/ambiente';
import { NOME_APLICACAO } from '@/constants/aplicacao';
import { useFluxoAcesso } from '@/hooks/autenticacao/useFluxoAcesso';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { useContextoAcesso } from '@/layouts/contextoAcesso';
import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import type { CamposAcesso } from '@/constants/autenticacao/validacaoAcesso';
import estilos from './PaginaLogin.module.css';

const AcessoDemonstracao = ambiente.dadosSimulados ? lazy(() => import('@/components/login/AcessoDemonstracao')) : null;

const AVISO_SENHA_REDEFINIDA: AvisoSenhaRedefinida = ambiente.dadosSimulados ? 'DEMONSTRACAO' : 'REAL';

export default function PaginaLogin() {
  useTituloDocumento('Entrar');
  const { registrarUsuario } = useAutenticacao();
  const { emailLembrado, senhaRedefinida, lembrarEmail } = useContextoAcesso();
  const [avisoSenhaRedefinida, setAvisoSenhaRedefinida] = useState<AvisoSenhaRedefinida | null>(null);

  const aoRecusarCredenciais = useCallback(() => selecionarCampoAcesso('senha'), []);

  const fluxo = useFluxoAcesso({
    emailInicial: emailLembrado,
    aoEntrar: registrarUsuario,
    aoEncontrarCampoInvalido: focarCampoAcesso,
    aoRecusarCredenciais,
  });

  useEffect(() => {
    if (!senhaRedefinida) return;
    setAvisoSenhaRedefinida(AVISO_SENHA_REDEFINIDA);
    focarCampoAcesso('senha');
  }, [senhaRedefinida]);

  const preencherDemonstracao = (campos: CamposAcesso) => {
    fluxo.preencher(campos);
    focarCampoAcesso('senha');
  };

  return (
    <>
      <CabecalhoAcesso titulo={`Bem-vindo ao ${NOME_APLICACAO}`}>
        Entre para acompanhar o desempenho das consultas do seu PostgreSQL e encontrar o que as deixa lentas.
      </CabecalhoAcesso>

      <FormularioAcesso
        campos={fluxo.campos}
        erros={fluxo.erros}
        enviando={fluxo.enviando}
        falha={fluxo.fase.tipo === 'ERRO' ? fluxo.fase.falha : null}
        senhaRedefinida={avisoSenhaRedefinida}
        aoAlterar={fluxo.alterarCampo}
        aoSair={fluxo.validarAoSair}
        aoEntrar={fluxo.entrar}
        aoPedirRecuperacao={() => lembrarEmail(fluxo.campos.email)}
      />

      {AcessoDemonstracao ? (
        <Suspense fallback={<div className={estilos.reservaDemonstracao} aria-hidden="true" />}>
          <AcessoDemonstracao desabilitado={fluxo.enviando} aoPreencher={preencherDemonstracao} />
        </Suspense>
      ) : null}
    </>
  );
}
