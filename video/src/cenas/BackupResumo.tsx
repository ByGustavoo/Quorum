import { AlarmClock, ArrowUpRight, Bell, CircleCheck, CircleX, Clock, DatabaseBackup, Download, HardDrive, Maximize2, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { chegada, entradaItem, misturar, pressao, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { Botao, IconeIndicador, Numero } from '../componentes/Interface';
import type { Tom } from '../componentes/Interface';
import { backupResumo, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const indicadores: { rotulo: string; icone: LucideIcon; tom: Tom; valor: string; apoio: string }[] = [
  { rotulo: 'Backups realizados', icone: DatabaseBackup, tom: 'destaque', valor: '154', apoio: 'Em todas as conexões' },
  { rotulo: 'Último backup', icone: Clock, tom: 'destaque', valor: 'há 3h', apoio: 'Pedidos a cada 6 horas: concluído' },
  { rotulo: 'Próximo lembrete', icone: Bell, tom: 'destaque', valor: 'em 2h', apoio: 'Pedidos a cada 6 horas' },
  { rotulo: 'Destino', icone: HardDrive, tom: 'destaque', valor: 'Seu computador', apoio: 'Pasta de downloads do navegador' },
  { rotulo: 'Concluídos', icone: CircleCheck, tom: 'sucesso', valor: '148', apoio: '96,1% dos backups' },
  { rotulo: 'Com falha', icone: CircleX, tom: 'erro', valor: '6', apoio: 'De 154 backups no histórico' },
];

export function BackupResumo() {
  const passo = usePasso();
  const acompanhamento = chegada(passo, backupResumo.acompanhamento, 26);
  const andamento = progresso(passo, backupResumo.progresso, backupResumo.duracaoProgresso, (t) => t);
  const concluido = passo >= backupResumo.concluido;
  const fimBackup = progresso(passo, backupResumo.concluido, 10);
  const giro = (passo * 24) % 360;
  const segundos = Math.max(0, Math.floor((passo - backupResumo.progresso) * 0.75));
  const percentual = Math.round(andamento * 100);

  return (
    <CenaDividida
      duracao={cenas.backupResumo.duracao}
      ladoTexto="direita"
      sobretitulo="BACKUP › RESUMO"
      titulo="O backup vai"
      tituloDestaque="direto para você."
      subtitulo="Escolha o que entra e acompanhe o progresso em qualquer tela. O arquivo vai para o seu computador, e o Quorum não guarda nenhuma cópia."
      inicioTitulo={backupResumo.titulo}
      inicioCartao={backupResumo.cartao}
      larguraTexto={600}
      sobreposicao={<Cursor de={{ x: 900, y: 1000 }} paradas={[{ x: 952, y: 776, clique: backupResumo.clique }]} saida={backupResumo.clique + 16} />}
    >
      <div style={{ position: 'relative', width: 930 }}>
        <Cartao estilo={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18, fontFamily: fontes.interface }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
            {indicadores.map(({ rotulo, icone, tom, valor, apoio }, indice) => (
              <div
                key={rotulo}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: '18px 20px',
                  borderLeft: indice % 3 === 0 ? 'none' : `1.5px solid ${cores.borda}`,
                  borderTop: indice < 3 ? 'none' : `1.5px solid ${cores.borda}`,
                  ...entradaItem(passo, backupResumo.indicadores[indice] ?? 0),
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 15, color: cores.texto }}>
                  <IconeIndicador icone={icone} tom={tom} tamanho={16} />
                  {rotulo}
                  {indice !== 3 ? <ArrowUpRight size={16} style={{ marginLeft: 'auto', color: cores.textoSecundario }} /> : null}
                </span>
                <Numero tamanho={indice === 3 ? 26 : 34}>{valor}</Numero>
                <span style={{ fontSize: 14, color: cores.textoSecundario }}>{apoio}</span>
              </div>
            ))}
          </div>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 20, fontWeight: 600, color: cores.texto }}>Pontos de atenção</span>
            <span style={{ fontSize: 15, color: cores.textoSecundario }}>Backups que pedem atenção, dos mais urgentes aos menos urgentes</span>
          </span>
          {[
            { icone: CircleX, cor: cores.erro, titulo: 'Estrutura semanal: O último backup falhou', texto: 'O PostgreSQL encerrou a conexão enquanto a estrutura do banco era lida.', acao: 'Ver o backup' },
            { icone: AlarmClock, cor: cores.aviso, titulo: 'Auditoria toda madrugada: Backup atrasado', texto: 'O lembrete de loja passou e o backup não foi feito. Com o site fechado, nada roda sozinho.', acao: 'Fazer agora' },
          ].map(({ icone: Icone, cor, titulo, texto, acao }, indice) => (
            <div key={titulo} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 12, background: cores.superficieSuave, ...entradaItem(passo, 34 + indice * 4) }}>
              <Icone size={20} color={cor} style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto }}>{titulo}</span>
                <span style={{ fontSize: 14, color: cores.textoSecundario }}>{texto}</span>
              </span>
              <Botao tamanho={15} escala={indice === 1 ? pressao(passo, backupResumo.clique) : 1}>{acao}</Botao>
            </div>
          ))}
        </Cartao>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 'calc(100% + 18px)',
            width: 460,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            padding: '16px 18px',
            borderRadius: 16,
            background: cores.superficieElevada,
            border: `1.5px solid ${cores.bordaForte}`,
            boxShadow: '0 30px 60px -20px rgba(0, 0, 0, 0.95)',
            fontFamily: fontes.interface,
            opacity: acompanhamento,
            transform: `translateY(${misturar(60, 0, acompanhamento)}px)`,
            zIndex: 5,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {concluido ? (
              <CircleCheck size={20} color={cores.sucesso} style={{ transform: `scale(${misturar(0.6, 1, fimBackup)})` }} />
            ) : (
              <svg width={20} height={20} viewBox="0 0 24 24" style={{ transform: `rotate(${giro}deg)` }}>
                <circle cx={12} cy={12} r={9} fill="none" stroke={cores.bordaForte} strokeWidth={3} />
                <path d="M12 3 a9 9 0 0 1 9 9" fill="none" stroke={cores.destaque} strokeWidth={3} strokeLinecap="round" />
              </svg>
            )}
            <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto }}>Auditoria toda madrugada</span>
              {concluido ? <span style={{ fontSize: 14, color: cores.sucesso, opacity: fimBackup }}>Pronto para baixar</span> : null}
            </span>
            <Maximize2 size={16} color={cores.textoSecundario} />
            <X size={17} color={cores.textoSecundario} />
          </span>
          {concluido ? (
            <span style={{ alignSelf: 'flex-start', opacity: fimBackup }}>
              <Botao icone={Download} tamanho={15}>Baixar backup</Botao>
            </span>
          ) : (
            <>
              <span style={{ height: 8, borderRadius: 4, background: cores.neutroSuave, overflow: 'hidden' }}>
                <span style={{ display: 'block', width: `${percentual}%`, height: '100%', borderRadius: 4, background: cores.grafico }} />
              </span>
              <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: cores.textoSecundario }}>
                <span>{percentual < 8 ? 'Etapa 1 de 4: conectando ao banco' : percentual >= 96 ? `${percentual}%, finalizando o arquivo` : `${percentual}%, exportando os objetos`}</span>
                <span style={{ fontFamily: fontes.numero }}>00:00:{String(segundos).padStart(2, '0')}</span>
              </span>
            </>
          )}
        </div>
      </div>
    </CenaDividida>
  );
}
