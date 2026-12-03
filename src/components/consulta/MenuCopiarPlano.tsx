import { Check, ChevronDown, Copy } from 'lucide-react';
import { MenuDeOpcoes, useMenuDeOpcoes } from '@/components/comum/MenuDeOpcoes';
import type { OpcaoDoMenu } from '@/components/comum/MenuDeOpcoes';
import { Botao } from '@/components/ui';
import type { PlanoExecucaoDTO } from '@/types';
import { useCopiaMarcada } from '@/hooks/useCopiaConfirmada';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import { planoEmJson, planoEmTexto } from '@/constants/consulta/planoExecucao';

type FormatoDoPlano = 'TEXTO' | 'JSON';

interface MenuCopiarPlanoProps {
  plano: PlanoExecucaoDTO;
}

const formatos: OpcaoDoMenu<FormatoDoPlano>[] = [
  { valor: 'TEXTO', rotulo: 'Texto', descricao: 'Como o psql mostra. Serve para o explain.depesz.com.' },
  { valor: 'JSON', rotulo: 'JSON', descricao: 'O formato JSON do EXPLAIN. Serve para o PEV2 e outras ferramentas.' },
];

const escrever: Record<FormatoDoPlano, (plano: PlanoExecucaoDTO) => string> = {
  TEXTO: planoEmTexto,
  JSON: planoEmJson,
};

export function MenuCopiarPlano({ plano }: MenuCopiarPlanoProps) {
  const notificacoes = useNotificacoes();
  const controle = useMenuDeOpcoes();
  const { copiado, copiar } = useCopiaMarcada<FormatoDoPlano>();

  const escolher = async (formato: FormatoDoPlano) => {
    if (await copiar(escrever[formato](plano), formato)) return;
    notificacoes.erro(
      'Não foi possível copiar o plano!',
      'O navegador bloqueou a área de transferência. Tente de novo depois de clicar na página.',
    );
  };

  return (
    <>
      <Botao
        ref={controle.gatilho}
        variante="secundario"
        tamanho="sm"
        icone={copiado ? Check : Copy}
        iconeDireita={ChevronDown}
        aria-haspopup="dialog"
        aria-expanded={controle.aberto}
        onClick={controle.alternar}
      >
        {copiado ? 'Copiado' : 'Copiar plano'}
      </Botao>
      <span className="visualmente-oculto" role="status">
        {copiado ? `Plano copiado em ${copiado === 'JSON' ? 'JSON' : 'texto'} para a área de transferência.` : ''}
      </span>

      <MenuDeOpcoes
        controle={controle}
        rotulo="Formato do plano copiado"
        titulo="Formato"
        opcoes={formatos}
        aoEscolher={(formato) => void escolher(formato)}
      />
    </>
  );
}
