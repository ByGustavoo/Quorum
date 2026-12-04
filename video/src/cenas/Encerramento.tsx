import { AbsoluteFill } from 'remotion';
import { estiloTransicaoCena, misturar, mola, progresso, usePasso } from '../animacao';
import { MarcaQuorum } from '../componentes/MarcaQuorum';
import { TextoRevelado } from '../componentes/TextoRevelado';
import { cenas, encerramento } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

export function Encerramento() {
  const passo = usePasso();
  const marca = mola(passo, encerramento.marca, 110, 14);
  const pontos = [0, 1, 2, 3, 4].map((indice) => mola(passo, encerramento.marca + indice * 2, 170, 14));
  const destaque = mola(passo, encerramento.marca + 12, 220, 11);
  const onda = progresso(passo, encerramento.marca + 14, 26);
  const nome = progresso(passo, encerramento.nome, 20);
  
  return (
    <AbsoluteFill style={{ ...estiloTransicaoCena(passo, cenas.encerramento.duracao, false), alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 48 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40, }}>
        <div style={{ transform: `scale(${misturar(0.6, 1, marca)})`, filter: `drop-shadow(0 16px 32px rgba(37, 99, 235, ${0.18 * destaque}))` }}>
          <MarcaQuorum tamanho={124} pontos={pontos} destaque={destaque} brilho={passo >= encerramento.marca + 14 ? onda : 0} />
        </div>
        <span
          style={{
            fontFamily: fontes.marca,
            fontSize: 120,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            lineHeight: 1,
            color: cores.texto,
            opacity: nome,
            transform: `translateX(${misturar(-30, 0, nome)}px)`,
            clipPath: `inset(-20% ${misturar(100, -5, nome)}% -20% 0)`,
          }}
        >
          Quorum
        </span>
      </div>
      <div style={{ display: 'flex', gap: 16, fontFamily: fontes.titulo, fontSize: 56, fontWeight: 500, letterSpacing: '-0.025em', color: cores.texto }}>
        <TextoRevelado inicio={encerramento.slogan} intervalo={2} trechos={[{ texto: 'Toda lentidão' }]} />
        <TextoRevelado inicio={encerramento.fechoSlogan} intervalo={3} duracao={20} trechos={[{ texto: 'tem uma origem.', cor: cores.destaque }]} />
      </div>
    </AbsoluteFill>
  );
}
