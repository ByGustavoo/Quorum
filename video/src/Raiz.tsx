import { Composition } from 'remotion';
import { Apresentacao } from './Apresentacao';
import { carregarFontes } from './fontes';
import { ALTURA, DURACAO_TOTAL, LARGURA, PASSOS_POR_SEGUNDO } from './linhaDoTempo';

carregarFontes();

const QUADROS_POR_SEGUNDO = 60;
const QUADROS_POR_SEGUNDO_PREVIA = 30;

export function Raiz() {
  return (
    <>
      <Composition
        id="ApresentacaoQuorum"
        component={Apresentacao}
        durationInFrames={(DURACAO_TOTAL * QUADROS_POR_SEGUNDO) / PASSOS_POR_SEGUNDO}
        fps={QUADROS_POR_SEGUNDO}
        width={LARGURA}
        height={ALTURA}
      />
      <Composition
        id="ApresentacaoQuorumPrevia"
        component={Apresentacao}
        durationInFrames={(DURACAO_TOTAL * QUADROS_POR_SEGUNDO_PREVIA) / PASSOS_POR_SEGUNDO}
        fps={QUADROS_POR_SEGUNDO_PREVIA}
        width={LARGURA}
        height={ALTURA}
      />
    </>
  );
}
