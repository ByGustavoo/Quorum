import { CircleCheck, CircleX, ChevronDown, Trash2 } from 'lucide-react';
import { entradaItem, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Selo } from '../componentes/Interface';
import { backupHistorico, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const linhas = [
  { nome: 'Auditoria toda madrugada', conexao: 'Loja — produção', banco: 'loja', data: '03/12/2026', hora: '22:10', duracao: '36,91 s', tamanho: '301,7 MB', tipo: 'Completo', falhou: false },
  { nome: 'Pedidos a cada 6 horas', conexao: 'Loja — homologação', banco: 'loja_hml', data: '03/12/2026', hora: '18:30', duracao: '22,03 s', tamanho: '389,4 MB', tipo: 'Só dados', falhou: false },
  { nome: 'Pedidos a cada 6 horas', conexao: 'Loja — homologação', banco: 'loja_hml', data: '03/12/2026', hora: '12:30', duracao: '22,02 s', tamanho: '389,3 MB', tipo: 'Só dados', falhou: false },
  { nome: 'Pedidos a cada 6 horas', conexao: 'Loja — homologação', banco: 'loja_hml', data: '03/12/2026', hora: '06:30', duracao: '21,79 s', tamanho: '387,3 MB', tipo: 'Só dados', falhou: false },
  { nome: 'Banco inteiro todo dia', conexao: 'Loja — produção', banco: 'loja', data: '03/12/2026', hora: '02:00', duracao: '1 min 23 s', tamanho: '1,5 GB', tipo: 'Completo', falhou: false },
  { nome: 'Pedidos a cada 6 horas', conexao: 'Loja — homologação', banco: 'loja_hml', data: '03/12/2026', hora: '00:30', duracao: '21,29 s', tamanho: '382,8 MB', tipo: 'Só dados', falhou: false },
  { nome: 'Pedidos a cada 6 horas', conexao: 'Loja — homologação', banco: 'loja_hml', data: '02/12/2026', hora: '18:30', duracao: '20,75 s', tamanho: '378,0 MB', tipo: 'Só dados', falhou: false },
];

const COLUNAS = 'minmax(0, 1.9fr) minmax(0, 0.75fr) minmax(0, 0.9fr) minmax(0, 0.5fr) minmax(0, 0.9fr) minmax(0, 0.8fr) minmax(0, 0.7fr) minmax(0, 1fr) 24px';

export function BackupHistorico() {
  const passo = usePasso();

  return (
    <CenaDividida
      duracao={cenas.backupHistorico.duracao}
      ladoTexto="esquerda"
      sobretitulo="BACKUP › HISTÓRICO"
      titulo="Cada backup"
      tituloDestaque="no histórico."
      subtitulo="Quando foi feito, de qual banco, quanto tempo levou e como terminou. Os arquivos ficam no computador de quem os fez."
      inicioTitulo={backupHistorico.titulo}
      inicioCartao={backupHistorico.cartao}
      larguraTexto={540}
    >
      <Cartao estilo={{ width: 1010, marginLeft: 'auto', padding: 0, fontFamily: fontes.interface, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 12, padding: '24px 26px 16px' }}>
          {['Todo o período', 'Qualquer banco', 'Qualquer status'].map((filtro) => (
            <span key={filtro} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 44, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${cores.bordaControle}`, fontSize: 16, color: cores.texto }}>
              {filtro} <ChevronDown size={17} color={cores.textoSecundario} />
            </span>
          ))}
        </div>
        <div style={{ padding: '0 26px 12px', fontSize: 15, color: cores.textoSecundario }}>155 backups</div>
        <div style={{ display: 'grid', gridTemplateColumns: COLUNAS, gap: 12, padding: '12px 26px', borderTop: `1.5px solid ${cores.borda}`, borderBottom: `1.5px solid ${cores.borda}`, fontSize: 14, color: cores.textoSecundario }}>
          {['Backup', 'Banco', 'Data', 'Horário', 'Duração', 'Tamanho', 'Tipo', 'Status', ''].map((coluna, indice) => (
            <span key={indice}>{coluna}</span>
          ))}
        </div>
        {linhas.map(({ nome, conexao, banco, data, hora, duracao, tamanho, tipo, falhou }, indice) => (
          <div
            key={`${nome}-${data}-${hora}`}
            style={{
              display: 'grid',
              gridTemplateColumns: COLUNAS,
              alignItems: 'center',
              gap: 12,
              padding: '13px 26px',
              borderBottom: indice < linhas.length - 1 ? `1.5px solid ${cores.borda}` : 'none',
              ...entradaItem(passo, backupHistorico.linhas[indice] ?? 0, 10),
            }}
          >
            <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontSize: 16, fontWeight: 600, color: cores.texto, whiteSpace: 'nowrap' }}>{nome}</span>
              <span style={{ fontSize: 13, color: cores.textoSecundario }}>{conexao}</span>
            </span>
            <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{banco}</span>
            <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{data}</span>
            <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{hora}</span>
            <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto, whiteSpace: 'nowrap' }}>{duracao}</span>
            <span style={{ fontFamily: fontes.numero, fontSize: 15, color: cores.texto }}>{tamanho}</span>
            <span style={{ fontSize: 14, color: cores.textoSecundario, whiteSpace: 'nowrap' }}>{tipo}</span>
            <span>{falhou ? <Selo tom="erro" icone={CircleX} tamanho={14}>Falhou</Selo> : <Selo tom="sucesso" icone={CircleCheck} tamanho={14}>Concluído</Selo>}</span>
            <Trash2 size={17} color={cores.textoSecundario} />
          </div>
        ))}
      </Cartao>
    </CenaDividida>
  );
}
