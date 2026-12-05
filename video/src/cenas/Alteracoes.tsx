import { ChevronRight, CircleCheck, Search, Undo2 } from 'lucide-react';
import { mola, misturar, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Selo, Sql } from '../componentes/Interface';
import { alteracoes, cenas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const itens = [
  { hora: '22:09', titulo: 'Concedeu SELECT em public.pedidos a relatorio_bi', comando: 'GRANT SELECT ON TABLE public.pedidos TO relatorio_bi;', desfeita: false },
  { hora: '20:38', titulo: 'Revogou UPDATE em public.categorias de relatorio_bi', comando: 'REVOKE UPDATE ON TABLE public.categorias FROM relatorio_bi;', desfeita: false },
  { hora: '20:38', titulo: 'Concedeu UPDATE em public.categorias a relatorio_bi', comando: 'GRANT UPDATE ON TABLE public.categorias TO relatorio_bi;', desfeita: true },
  { hora: '20:37', titulo: 'Excluiu teste_varredura', comando: 'DROP OWNED BY teste_varredura; e mais 1 comando', desfeita: false },
  { hora: '20:36', titulo: 'Criou o usuário teste_varredura e mais 7 mudanças', comando: 'CREATE ROLE teste_varredura LOGIN CONNECTION LIMIT 5; e mais 7 comandos', desfeita: false },
];

export function Alteracoes() {
  const passo = usePasso();

  return (
    <CenaDividida
      duracao={cenas.alteracoes.duracao}
      ladoTexto="esquerda"
      sobretitulo="USUÁRIOS E PERMISSÕES › ALTERAÇÕES"
      titulo="Toda mudança"
      tituloDestaque="fica registrada."
      subtitulo="Quem fez, quando, os comandos que rodaram e o que o banco recusou. Para desfazer, o comando inverso passa pela mesma revisão."
      inicioTitulo={alteracoes.titulo}
      inicioCartao={alteracoes.cartao}
      larguraTexto={580}
    >
      <Cartao estilo={{ width: 1000, marginLeft: 'auto', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 16, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', gap: 14 }}>
          <span style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, height: 46, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${cores.bordaControle}`, fontSize: 16, color: cores.textoTerciario }}>
            <Search size={18} /> Papel, objeto, comando ou conta
          </span>
          <span style={{ display: 'flex', alignItems: 'center', height: 46, padding: '0 14px', borderRadius: 10, border: `1.5px solid ${cores.bordaControle}`, fontSize: 16, color: cores.textoSecundario }}>Qualquer resultado</span>
        </div>
        <span style={{ fontSize: 15, color: cores.textoSecundario }}>Hoje, 3 de dezembro</span>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
          <span style={{ position: 'absolute', left: 81, top: 18, bottom: 18, width: 2, background: cores.borda }} />
          {itens.map(({ hora, titulo, comando, desfeita }, indice) => {
            const entrada = mola(passo, alteracoes.itens[indice] ?? 0, 170, 17);
            return (
              <div
                key={titulo}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 18,
                  padding: '14px 0',
                  borderBottom: indice < itens.length - 1 ? `1.5px solid ${cores.borda}` : 'none',
                  opacity: entrada,
                  transform: `translateY(${misturar(-20, 0, entrada)}px)`,
                }}
              >
                <span style={{ width: 56, paddingTop: 3, fontFamily: fontes.numero, fontSize: 15, color: cores.textoSecundario }}>{hora}</span>
                <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 18, height: 26, background: cores.superficie }}>
                  {desfeita ? <Undo2 size={17} color={cores.textoSecundario} /> : <CircleCheck size={17} color={cores.sucesso} />}
                </span>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
                  <span style={{ fontSize: 17, fontWeight: 600, color: cores.texto }}>{titulo}</span>
                  <Sql texto={comando} tamanho={14} cor={cores.textoSecundario} />
                  <span style={{ fontSize: 13, color: cores.textoTerciario }}>demo@quorum.local como postgres</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 2 }}>
                  {desfeita ? <Selo icone={Undo2} tamanho={14}>Desfeita</Selo> : <Selo tom="sucesso" icone={CircleCheck} tamanho={14}>Aplicada</Selo>}
                  <ChevronRight size={18} color={cores.textoSecundario} />
                </span>
              </div>
            );
          })}
        </div>
      </Cartao>
    </CenaDividida>
  );
}
