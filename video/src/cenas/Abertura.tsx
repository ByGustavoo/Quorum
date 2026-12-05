import { AbsoluteFill } from 'remotion';
import { estiloTransicaoCena, misturar, mola, progresso, usePasso } from '../animacao';
import { MarcaQuorum } from '../componentes/MarcaQuorum';
import { abertura, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const NOME = 'Quorum';
const LEGENDA = 'Gestão de Bancos de Dados';
const LARGURA_NOME = 490;

export function Abertura() {
  const passo = usePasso();
  const pontos = abertura.pontos.map((inicio) => mola(passo, inicio, 170, 13));
  const destaque = mola(passo, abertura.destaque, 220, 11);
  const onda = progresso(passo, abertura.destaque + 2, 26);
  const deslocamento = progresso(passo, abertura.nome - 6, 24);
  const legenda = progresso(passo, abertura.legenda, 22);
  const giro = misturar(-30, 0, progresso(passo, abertura.pontos[0], 40));

  return (
    <AbsoluteFill style={{ ...estiloTransicaoCena(passo, cenas.abertura.duracao), alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: misturar(0, 44, deslocamento) }}>
        <div style={{ position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              inset: -90,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(91, 156, 255, ${0.1 * destaque}), transparent 62%)`,
              filter: 'blur(12px)',
            }}
          />
          <div style={{ transform: `rotate(${giro}deg)`, filter: `drop-shadow(0 16px 32px rgba(37, 99, 235, ${0.18 * destaque}))` }}>
            <MarcaQuorum tamanho={164} pontos={pontos} destaque={destaque} brilho={passo >= abertura.destaque + 2 ? onda : 0} />
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              width: misturar(0, 525, deslocamento),
              overflow: 'hidden',
              fontFamily: fontes.marca,
              fontSize: 146,
              fontWeight: 600,
              letterSpacing: '-0.035em',
              color: cores.texto,
              lineHeight: 1,
              paddingBottom: 22,
              marginBottom: -22,
            }}
          >
            {NOME.split('').map((letra, indice) => {
              const t = progresso(passo, abertura.nome + indice * abertura.intervaloLetras, 20);
              return (
                <span key={indice} style={{ display: 'inline-block', transform: `translateY(${misturar(110, 0, t)}%)`, opacity: t }}>
                  {letra}
                </span>
              );
            })}
          </div>
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: 25,
              width: LARGURA_NOME,
              marginTop: 10,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: fontes.interface,
              fontSize: 23,
              fontWeight: 450,
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: cores.textoSecundario,
              opacity: legenda,
              clipPath: `inset(0 ${misturar(100, 0, legenda)}% 0 0)`,
            }}
          >
            {LEGENDA.split('').map((letra, indice) => (
              <span key={indice} style={{ width: letra === ' ' ? 10 : undefined }}>
                {letra === ' ' ? '' : letra}
              </span>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}
