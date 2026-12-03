import { Eye, EyeOff, LayoutDashboard, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { EstadoVazio } from '@/components/ui/EstadoVazio';
import { Painel } from '@/components/ui/Painel';
import { ID_CONTEUDO_PRINCIPAL } from '@/constants/aplicacao';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import type { CodigoTela } from '@/types';
import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import { useTelas } from '@/providers/ProvedorTelas';
import { podeAbrirTela } from '@/constants/administracao/permissoesConta';
import { rotuloDaTela } from '@/constants/tela/telasOcultas';
import { caminhos } from '@/routes/caminhos';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import estilos from './TelaOculta.module.css';

export function TelaOculta({ tela }: { tela: CodigoTela }) {
  const navegar = useNavigate();
  const notificacoes = useNotificacoes();
  const { usuario } = useAutenticacao();
  const { definirOculta } = useTelas();
  const rotulo = rotuloDaTela(tela);
  const titulo = rotulo.split(' › ').pop() ?? rotulo;
  const vaiAoDashboard = podeAbrirTela(usuario, caminhos.dashboard);
  useTituloDocumento(`${titulo}: tela oculta`);

  const mostrarDeNovo = () => {
    definirOculta(tela, false);
    notificacoes.sucesso(`Tela de volta ao menu: ${rotulo}!`);
    document.getElementById(ID_CONTEUDO_PRINCIPAL)?.focus({ preventScroll: true });
  };

  return (
    <>
      <CabecalhoPagina titulo={titulo} descricao={`${rotulo} está fora do menu.`} />

      <Painel>
        <EstadoVazio
          icone={EyeOff}
          titulo="Esta tela está oculta"
          descricao="Você a tirou do menu em Configurações › Telas. Nada foi apagado: ela volta inteira assim que for mostrada de novo."
          acao={
            <div className={estilos.acoes}>
              <Botao icone={Eye} onClick={mostrarDeNovo}>
                Mostrar de novo
              </Botao>
              {vaiAoDashboard ? (
                <Botao variante="secundario" icone={LayoutDashboard} onClick={() => navegar(caminhos.dashboard)}>
                  Ir para o Dashboard
                </Botao>
              ) : (
                <Botao variante="secundario" icone={Settings} onClick={() => navegar(caminhos.configuracoes)}>
                  Abrir Configurações
                </Botao>
              )}
            </div>
          }
        />
      </Painel>
    </>
  );
}
