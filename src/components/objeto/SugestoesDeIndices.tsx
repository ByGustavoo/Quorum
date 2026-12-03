import { History, ListTree } from 'lucide-react';
import { ComandoDoIndice, ObservacaoSobreIndices } from '@/components/comum/ComandoDoIndice';
import { Botao, EsqueletoLista } from '@/components/ui';
import type { ConsultaDetalhadaDTO, SugestaoDeIndiceDTO } from '@/types';
import { ItemConsulta } from './DetalheObjeto';
import estilos from './SugestoesDeIndices.module.css';

interface AcoesDasConsultas {
  aoVerPlano: (consulta: ConsultaDetalhadaDTO) => void;
  aoVerHistorico: (consulta: ConsultaDetalhadaDTO) => void;
}

interface SugestoesDeIndicesProps extends AcoesDasConsultas {
  sugestoes: SugestaoDeIndiceDTO[];
}

export function SugestoesDeIndices({ sugestoes, aoVerPlano, aoVerHistorico }: SugestoesDeIndicesProps) {
  return (
    <div className={estilos.corpo}>
      <h2 className="visualmente-oculto">Índices sugeridos pelos planos</h2>
      <p className={estilos.introducao}>
        Os índices que faltam segundo os planos de execução dos últimos 30 dias, para avaliar e criar por conta própria.
      </p>
      <ul className={estilos.lista}>
        {sugestoes.map((sugestao) => (
          <Sugestao key={sugestao.comando} sugestao={sugestao} aoVerPlano={aoVerPlano} aoVerHistorico={aoVerHistorico} />
        ))}
      </ul>
      <ObservacaoSobreIndices />
    </div>
  );
}

export function EsqueletoSugestoesDeIndices() {
  return (
    <div className={estilos.corpo}>
      <EsqueletoLista linhas={3} rotulo="Carregando os índices sugeridos…" />
    </div>
  );
}

function Sugestao({ sugestao, aoVerPlano, aoVerHistorico }: AcoesDasConsultas & { sugestao: SugestaoDeIndiceDTO }) {
  return (
    <li className={estilos.sugestao}>
      <p className={estilos.alvo}>
        <span className="codigo">{sugestao.tabela}</span>
        <span className={estilos.colunas}>
          <span className="codigo">({sugestao.colunas.join(', ')})</span>
        </span>
      </p>
      <ComandoDoIndice comando={sugestao.comando} extensao={sugestao.extensao} />
      <ul className={estilos.consultas} aria-label="Consultas cujo plano pede este índice">
        {sugestao.consultas.map((consulta) => (
          <li key={consulta.id}>
            <ItemConsulta consulta={consulta} etapa="Pedido pelo plano desta consulta">
              <Botao variante="terciario" tamanho="sm" icone={ListTree} onClick={() => aoVerPlano(consulta)}>
                Ver plano
              </Botao>
              <Botao variante="terciario" tamanho="sm" icone={History} onClick={() => aoVerHistorico(consulta)}>
                Ver histórico
              </Botao>
            </ItemConsulta>
          </li>
        ))}
      </ul>
    </li>
  );
}
