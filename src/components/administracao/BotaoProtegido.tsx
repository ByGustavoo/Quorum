import type { MouseEvent } from 'react';
import { Botao, Dica } from '@/components/ui';
import type { BotaoProps } from '@/components/ui';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from '@/components/usuario/BotaoDeAlteracao.module.css';

interface BotaoProtegidoProps extends BotaoProps {
  motivo: string | null;
  tituloDoMotivo?: string;
}

export function BotaoProtegido({ motivo, tituloDoMotivo = 'Esta ação está protegida', onClick, className, ...resto }: BotaoProtegidoProps) {
  const notificacoes = useNotificacoes();
  const aoClicar = (evento: MouseEvent<HTMLButtonElement>) => {
    if (motivo) {
      notificacoes.aviso(tituloDoMotivo, motivo);
      return;
    }
    onClick?.(evento);
  };
  const botao = (
    <Botao
      {...resto}
      className={juntarClasses(motivo && estilos.bloqueado, className)}
      aria-disabled={motivo ? true : undefined}
      onClick={aoClicar}
    />
  );
  return motivo ? (
    <Dica titulo={tituloDoMotivo} conteudo={motivo} descrever>
      {botao}
    </Dica>
  ) : (
    botao
  );
}
