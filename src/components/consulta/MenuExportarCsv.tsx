import { ChevronDown, Download } from 'lucide-react';
import { MenuDeOpcoes, useMenuDeOpcoes } from '@/components/comum/MenuDeOpcoes';
import type { OpcaoDoMenu } from '@/components/comum/MenuDeOpcoes';
import { Botao } from '@/components/ui';
import { descricaoPadraoNumerico, padroesNumericos, rotuloPadraoNumerico } from '@/constants/relatorio/exportacaoRelatorio';
import type { PadraoNumerico } from '@/constants/relatorio/exportacaoRelatorio';

interface MenuExportarCsvProps {
  exportando: boolean;
  desabilitado: boolean;
  aoExportar: (padrao: PadraoNumerico) => void;
  className?: string;
}

const opcoes: OpcaoDoMenu<PadraoNumerico>[] = padroesNumericos.map((padrao) => ({
  valor: padrao,
  rotulo: rotuloPadraoNumerico[padrao],
  descricao: descricaoPadraoNumerico[padrao],
}));

export function MenuExportarCsv({ exportando, desabilitado, aoExportar, className }: MenuExportarCsvProps) {
  const controle = useMenuDeOpcoes();

  return (
    <>
      <Botao
        ref={controle.gatilho}
        variante="secundario"
        icone={Download}
        iconeDireita={ChevronDown}
        className={className}
        carregando={exportando}
        disabled={desabilitado}
        aria-haspopup="dialog"
        aria-expanded={controle.aberto}
        onClick={controle.alternar}
      >
        Exportar CSV
      </Botao>

      <MenuDeOpcoes
        controle={controle}
        rotulo="Padrão dos números do arquivo CSV"
        titulo="Padrão dos números"
        opcoes={opcoes}
        aoEscolher={aoExportar}
      />
    </>
  );
}
