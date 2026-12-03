import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AcompanhamentoBackup } from '@/components/backup/AcompanhamentoBackup';
import { LimiteDeErro } from '@/components/erro/LimiteDeErro';
import { Cabecalho } from '@/components/layout/Cabecalho';
import { EsqueletoPagina } from '@/components/layout/EsqueletoPagina';
import { FalhaNaTela } from '@/components/erro/FalhaNaTela';
import { GuardaDaTela, deveDesviarDaTela, telaNegada } from '@/components/layout/GuardaDaTela';
import { MenuLateral } from '@/components/layout/MenuLateral';
import { SemAcessoNaTela } from '@/components/erro/SemAcessoNaTela';
import { TelaOculta } from '@/components/tela/TelaOculta';
import { TransicaoDeTela } from '@/components/layout/TransicaoDeTela';
import { CHAVE_MENU_RECOLHIDO, ID_CONTEUDO_PRINCIPAL } from '@/constants/aplicacao';
import { useArmazenamentoLocal } from '@/hooks/useArmazenamentoLocal';
import { useMenuEmGaveta } from '@/hooks/useConsultaMidia';
import { useRegistroDaTela } from '@/hooks/auditoria/useRegistroDaTela';
import { useTravarRolagem } from '@/hooks/useTravarRolagem';
import { ProvedorAlteracoes } from '@/providers/ProvedorAlteracoes';
import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import { ProvedorBackupLocal } from '@/providers/ProvedorBackupLocal';
import { ProvedorNovaConexao } from '@/providers/ProvedorNovaConexao';
import { ProvedorTelas, useTelas } from '@/providers/ProvedorTelas';
import { telaDoDestino } from '@/constants/tela/telasOcultas';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './LayoutAplicacao.module.css';

export function LayoutAplicacao() {
  return (
    <ProvedorBackupLocal>
      <ProvedorTelas>
        <CascaDaAplicacao />
      </ProvedorTelas>
    </ProvedorBackupLocal>
  );
}

function ConteudoDaTela() {
  const { pathname } = useLocation();
  const { carregado, telasOcultas } = useTelas();
  const tela = telaDoDestino(pathname);

  if (tela && !carregado) return <EsqueletoPagina rotulo="Carregando a página…" />;
  if (tela && telasOcultas.includes(tela)) return <TelaOculta tela={tela} />;
  return <Outlet />;
}

function CascaDaAplicacao() {
  const [recolhido, setRecolhido] = useArmazenamentoLocal(CHAVE_MENU_RECOLHIDO, false);
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const emGaveta = useMenuEmGaveta();
  const localizacao = useLocation();
  const botaoMenuRef = useRef<HTMLButtonElement>(null);
  const primeiraRenderizacao = useRef(true);
  const { usuario } = useAutenticacao();
  useRegistroDaTela(!deveDesviarDaTela(usuario, localizacao.pathname));

  const fecharGaveta = useCallback(() => setGavetaAberta(false), []);

  useEffect(() => {
    setGavetaAberta(false);
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById(ID_CONTEUDO_PRINCIPAL)?.focus({ preventScroll: true });
  }, [localizacao.pathname]);

  useEffect(() => {
    if (!emGaveta) setGavetaAberta(false);
  }, [emGaveta]);

  useTravarRolagem(gavetaAberta && emGaveta);

  const negada = telaNegada(usuario, localizacao.pathname);
  if (negada) return <SemAcessoNaTela key={negada.caminho} tela={negada} />;

  return (
    <ProvedorNovaConexao>
      <ProvedorAlteracoes>
        <div className={juntarClasses(estilos.casca, recolhido && estilos.cascaRecolhida)}>
          <a className="link-pular" href={`#${ID_CONTEUDO_PRINCIPAL}`}>
            Pular para o conteúdo
          </a>

          <MenuLateral
            recolhido={recolhido}
            emGaveta={emGaveta}
            abertoEmGaveta={gavetaAberta && emGaveta}
            aoAlternarRecolhido={() => setRecolhido(!recolhido)}
            aoFecharGaveta={fecharGaveta}
          />

          <div className={estilos.principal}>
            <Cabecalho
              ref={botaoMenuRef}
              emGaveta={emGaveta}
              gavetaAberta={gavetaAberta}
              aoAbrirMenu={() => setGavetaAberta(true)}
            />
            <main className={estilos.conteudo} id={ID_CONTEUDO_PRINCIPAL} tabIndex={-1}>
              <TransicaoDeTela chave={localizacao.pathname}>
                <div className={estilos.limite} key={localizacao.pathname}>
                  <LimiteDeErro alternativa={(erro) => <FalhaNaTela erro={erro} />}>
                    <Suspense fallback={<EsqueletoPagina rotulo="Carregando a página…" />}>
                      <GuardaDaTela>
                        <ConteudoDaTela />
                      </GuardaDaTela>
                    </Suspense>
                  </LimiteDeErro>
                </div>
              </TransicaoDeTela>
            </main>
            <AcompanhamentoBackup />
          </div>
        </div>
      </ProvedorAlteracoes>
    </ProvedorNovaConexao>
  );
}
