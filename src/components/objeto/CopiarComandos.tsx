import { Check, Copy } from 'lucide-react';
import { Botao } from '@/components/ui';
import { useCopiaConfirmada } from '@/hooks/useCopiaConfirmada';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import type { LoteDeComandos } from '@/constants/objeto/indices';
import { formatarNumero, pluralizar } from '@/utils/formatacao';

const ERRO_PADRAO = 'O navegador bloqueou a área de transferência. Abra cada índice e copie o comando pelo detalhe.';

export function CopiarComandos({ lote, seFalhar = ERRO_PADRAO }: { lote: LoteDeComandos; seFalhar?: string }) {
  const notificacoes = useNotificacoes();
  const { copiado: copiados, copiar: copiarConfirmando } = useCopiaConfirmada();
  const quantidade = lote.comandos.length;

  const copiar = async () => {
    if (await copiarConfirmando(lote.comandos.join('\n'))) {
      return;
    }
    notificacoes.erro('Não foi possível copiar os comandos!', seFalhar);
  };

  return (
    <>
      <Botao
        variante="secundario"
        tamanho="sm"
        icone={copiados ? Check : Copy}
        aria-label={copiados ? undefined : lote.descricao}
        onClick={() => void copiar()}
      >
        {copiados ? pluralizar(quantidade, 'Copiado', 'Copiados') : lote.rotulo}
      </Botao>
      <span className="visualmente-oculto" role="status">
        {copiados
          ? `${formatarNumero(quantidade)} ${pluralizar(quantidade, 'comando copiado', 'comandos copiados')} para a área de transferência.`
          : ''}
      </span>
    </>
  );
}
