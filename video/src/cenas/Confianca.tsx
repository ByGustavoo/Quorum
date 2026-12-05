import { HardDriveDownload, KeyRound, ListChecks, ScrollText, ShieldCheck } from 'lucide-react';
import { AbsoluteFill } from 'remotion';
import { estiloTransicaoCena, misturar, mola, progresso, usePasso } from '../animacao';
import { Sobretitulo } from '../componentes/Sobretitulo';
import { TextoRevelado } from '../componentes/TextoRevelado';
import { cenas, confianca } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const selos = [
  { icone: KeyRound, rotulo: 'A senha do banco nunca fica no navegador' },
  { icone: HardDriveDownload, rotulo: 'Backup só no seu computador' },
  { icone: ListChecks, rotulo: 'Toda alteração passa por revisão' },
  { icone: ScrollText, rotulo: 'Auditoria que nenhuma conta apaga' },
  { icone: ShieldCheck, rotulo: 'Permissões por conta' },
];

const estiloTitulo = {
  fontFamily: fontes.titulo,
  fontSize: 100,
  fontWeight: 620,
  letterSpacing: '-0.04em',
  lineHeight: 1.04,
  color: cores.texto,
  textAlign: 'center' as const,
};

export function Confianca() {
  const passo = usePasso();

  return (
    <AbsoluteFill style={{ ...estiloTransicaoCena(passo, cenas.confianca.duracao), alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 40 }}>
      <Sobretitulo texto="SEGURANÇA" inicio={confianca.titulo} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <TextoRevelado inicio={confianca.titulo + 2} intervalo={2} trechos={[{ texto: 'Feito para quem' }]} estilo={estiloTitulo} />
        <TextoRevelado inicio={confianca.titulo + 8} intervalo={2.5} trechos={[{ texto: 'cuida de dados.', cor: cores.destaque }]} estilo={estiloTitulo} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 22, maxWidth: 1560, marginTop: 20 }}>
        {selos.map(({ icone: Icone, rotulo }, indice) => {
          const entrada = mola(passo, confianca.selos[indice] ?? 0, 170, 15);
          return (
            <span
              key={rotulo}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '16px 28px 16px 18px',
                borderRadius: 999,
                background: cores.superficie,
                border: `1.5px solid ${cores.borda}`,
                fontFamily: fontes.interface,
                fontSize: 27,
                fontWeight: 500,
                color: cores.texto,
                opacity: entrada,
                transform: `translateY(${misturar(40, 0, entrada)}px) scale(${misturar(0.85, 1, entrada)})`,
                boxShadow: '0 24px 48px -24px rgba(0, 0, 0, 0.8)',
              }}
            >
              <span style={{ display: 'flex', padding: 10, borderRadius: 12, background: cores.destaqueSuave, color: cores.destaque }}>
                <Icone size={26} strokeWidth={2.1} />
              </span>
              {rotulo}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 12,
          maxWidth: 1240,
          fontFamily: fontes.interface,
          fontSize: 29,
          lineHeight: 1.45,
          textAlign: 'center',
          fontWeight: 500,
          color: cores.texto,
          opacity: progresso(passo, confianca.rodape, 18),
          textWrap: 'balance',
        }}
      >
        O Quorum encontra a causa. Você decide o que muda no banco.
      </div>
    </AbsoluteFill>
  );
}
