import { CloudOff, OctagonAlert, RotateCw } from 'lucide-react';
import { recarregarPagina } from './LimiteDeErro';
import { Botao } from '@/components/ui/Botao';
import { EstadoErro } from '@/components/ui/EstadoErro';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import { interpretarFalhaDeTela } from '@/utils/falhaDeTela';
import estilos from './FalhaNaTela.module.css';

export function FalhaNaTela({ erro }: { erro: unknown }) {
  const falha = interpretarFalhaDeTela(erro, 'TELA');
  useTituloDocumento(falha.tituloDaAba);
  return (
    <div className={estilos.falha}>
      <EstadoErro
        titulo={falha.titulo}
        descricao={falha.descricao}
        icone={falha.motivo === 'CARREGAMENTO' ? CloudOff : OctagonAlert}
        acoes={
          <Botao icone={RotateCw} onClick={recarregarPagina}>
            Recarregar a página
          </Botao>
        }
      />
    </div>
  );
}
