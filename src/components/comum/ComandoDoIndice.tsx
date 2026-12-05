import { Check, Copy, Info } from 'lucide-react';
import { Botao } from '@/components/ui';
import { useCopiaConfirmada } from '@/hooks/useCopiaConfirmada';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import estilos from './ComandoDoIndice.module.css';

interface ComandoDoIndiceProps {
  comando: string;
  extensao: string | null;
}

export function ComandoDoIndice({ comando, extensao }: ComandoDoIndiceProps) {
  const notificacoes = useNotificacoes();
  const { copiado, copiar } = useCopiaConfirmada();

  const copiarComando = async () => {
    if (await copiar(comando)) return;
    notificacoes.erro(
      'Não foi possível copiar o comando!',
      'O navegador bloqueou a área de transferência. Selecione o texto do comando e copie por lá.',
    );
  };

  return (
    <>
      <div className={estilos.comando}>
        <code>{comando}</code>
        <Botao variante="secundario" tamanho="sm" className={estilos.copiar} icone={copiado ? Check : Copy} onClick={() => void copiarComando()}>
          {copiado ? 'Copiado' : 'Copiar'}
        </Botao>
      </div>
      <span className="visualmente-oculto" role="status">
        {copiado ? 'Comando copiado para a área de transferência.' : ''}
      </span>
      {extensao ? (
        <p className={estilos.extensao}>
          Precisa da extensão {extensao}, que se instala com <code>CREATE EXTENSION IF NOT EXISTS {extensao};</code>
        </p>
      ) : null}
    </>
  );
}

export function ObservacaoSobreIndices() {
  return (
    <p className={estilos.observacao}>
      <Info size={14} strokeWidth={2.25} aria-hidden="true" />
      <span>
        <code>CONCURRENTLY</code> cria o índice sem bloquear as gravações na tabela, mas leva mais tempo e não pode
        rodar dentro de uma transação. Todo índice novo também deixa as gravações um pouco mais lentas.
      </span>
    </p>
  );
}
