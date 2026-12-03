import { CornerDownRight } from 'lucide-react';
import { CabecalhoPainel, Painel } from '@/components/ui';
import type { PlanoExecucaoDTO, SugestaoIndiceDTO } from '@/types';
import { descreverNo, encontrarNo, motivoDaSugestao } from '@/constants/consulta/planoExecucao';
import { ComandoDoIndice, ObservacaoSobreIndices } from '@/components/comum/ComandoDoIndice';
import diagnostico from './DiagnosticoPlano.module.css';
import estilos from './IndicesSugeridos.module.css';

interface IndicesSugeridosProps {
  plano: PlanoExecucaoDTO;
  aoIrParaEtapa: ((id: number) => void) | null;
}

export function IndicesSugeridos({ plano, aoIrParaEtapa }: IndicesSugeridosProps) {
  return (
    <Painel aria-labelledby="titulo-indices-sugeridos" className={estilos.painel}>
      <CabecalhoPainel
        titulo={<span id="titulo-indices-sugeridos">Índices sugeridos</span>}
        descricao="Comandos para avaliar e executar por conta própria: o Quorum não altera nada no banco"
      />
      <ul className={estilos.lista}>
        {plano.sugestoes.map((sugestao) => (
          <Sugestao
            key={sugestao.comando}
            sugestao={sugestao}
            etapa={encontrarNo(plano, sugestao.no)}
            aoIrParaEtapa={aoIrParaEtapa}
          />
        ))}
      </ul>
      <ObservacaoSobreIndices />
    </Painel>
  );
}

interface SugestaoProps {
  sugestao: SugestaoIndiceDTO;
  etapa: ReturnType<typeof encontrarNo>;
  aoIrParaEtapa: ((id: number) => void) | null;
}

function Sugestao({ sugestao, etapa, aoIrParaEtapa }: SugestaoProps) {
  return (
    <li className={estilos.sugestao}>
      <p className={estilos.motivo}>{motivoDaSugestao(sugestao, etapa)}</p>
      <ComandoDoIndice comando={sugestao.comando} extensao={sugestao.extensao} />
      {etapa && aoIrParaEtapa ? (
        <button type="button" className={diagnostico.irPara} onClick={() => aoIrParaEtapa(etapa.id)}>
          <CornerDownRight size={13} strokeWidth={2.25} aria-hidden="true" />
          Ver {descreverNo(etapa)} na árvore
        </button>
      ) : null}
    </li>
  );
}
