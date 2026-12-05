import { Check, Laptop, Moon, Pencil, Plus, Sun, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { interpolateColors } from 'remotion';
import { entradaItem, pressao, progresso, usePasso } from '../animacao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { cenas, configuracoes } from '../linhaDoTempo';
import { cores, coresClaras, fontes } from '../tema';

const temas: { rotulo: string; descricao: string; icone: LucideIcon }[] = [
  { rotulo: 'Claro', descricao: 'Ideal para ambientes bem iluminados.', icone: Sun },
  { rotulo: 'Escuro', descricao: 'Menos brilho para uso noturno.', icone: Moon },
  { rotulo: 'Automático', descricao: 'Acompanha o seu aparelho.', icone: Laptop },
];

const conexoes = [
  { nome: 'Loja — produção', url: 'postgres@db.empresa.com:5432/loja', emUso: true },
  { nome: 'Loja — homologação', url: 'app@hml.empresa.com:5432/loja_hml', emUso: false },
  { nome: 'Loja local', url: 'postgres@localhost:5432/loja', emUso: false },
];

export function Configuracoes() {
  const passo = usePasso();
  const paraClaro = progresso(passo, configuracoes.cliqueClaro, configuracoes.duracaoTema);
  const paraEscuro = progresso(passo, configuracoes.cliqueEscuro, configuracoes.duracaoTema);
  const claro = paraClaro * (1 - paraEscuro);
  const cor = (escura: string, clara: string) => interpolateColors(claro, [0, 1], [escura, clara]);
  const temaAtivo = passo >= configuracoes.cliqueClaro && passo < configuracoes.cliqueEscuro ? 0 : 1;

  const superficie = cor(cores.superficie, coresClaras.superficie);
  const suave = cor(cores.superficieSuave, coresClaras.superficieSuave);
  const borda = cor(cores.borda, coresClaras.borda);
  const bordaForte = cor(cores.bordaForte, coresClaras.bordaForte);
  const texto = cor(cores.texto, coresClaras.texto);
  const secundario = cor(cores.textoSecundario, coresClaras.textoSecundario);
  const destaque = cor(cores.destaque, coresClaras.destaque);
  const destaqueSuave = cor(cores.destaqueSuave, coresClaras.destaqueSuave);
  const fundo = cor(cores.fundo, coresClaras.fundo);

  const painel = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 12,
    padding: '20px 24px',
    borderRadius: 16,
    background: superficie,
    border: `1.5px solid ${borda}`,
  };

  return (
    <CenaDividida
      duracao={cenas.configuracoes.duracao}
      ladoTexto="esquerda"
      sobretitulo="CONFIGURAÇÕES"
      titulo="Do seu jeito,"
      tituloDestaque="claro ou escuro."
      subtitulo="Tema claro, escuro ou automático e as conexões salvas na sua conta, num só lugar."
      inicioTitulo={configuracoes.titulo}
      inicioCartao={configuracoes.cartao}
      larguraTexto={580}
      sobreposicao={
        <Cursor
          de={{ x: 1500, y: 1020 }}
          paradas={[
            { x: 990, y: 414, clique: configuracoes.cliqueClaro },
            { x: 1305, y: 414, clique: configuracoes.cliqueEscuro },
          ]}
          saida={configuracoes.cliqueEscuro + 18}
        />
      }
    >
      <div
        style={{
          width: 1010,
          marginLeft: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: 20,
          borderRadius: 24,
          background: fundo,
          border: `1.5px solid ${bordaForte}`,
          boxShadow: '0 40px 80px -30px rgba(0, 0, 0, 0.85)',
          fontFamily: fontes.interface,
        }}
      >
        <div style={painel}>
          <span style={{ fontSize: 21, fontWeight: 600, color: texto }}>Aparência</span>
          <span style={{ fontSize: 15, color: secundario, marginTop: -8 }}>A mudança vale na hora e fica salva neste navegador.</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {temas.map(({ rotulo, descricao, icone: Icone }, indice) => {
              const ativo = indice === temaAtivo;
              const clique = indice === 0 ? configuracoes.cliqueClaro : indice === 1 ? configuracoes.cliqueEscuro : -100;
              return (
                <div
                  key={rotulo}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    gap: 12,
                    padding: '14px 16px',
                    borderRadius: 12,
                    border: `1.5px solid ${ativo ? destaque : borda}`,
                    background: ativo ? destaqueSuave : 'transparent',
                    transform: `scale(${pressao(passo, clique)})`,
                  }}
                >
                  <span style={{ display: 'flex', padding: 8, height: 'fit-content', borderRadius: 9, background: suave, color: ativo ? destaque : secundario }}>
                    <Icone size={18} />
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span style={{ fontSize: 16, fontWeight: 600, color: texto }}>{rotulo}</span>
                    <span style={{ fontSize: 13, color: secundario }}>{descricao}</span>
                  </span>
                  {ativo ? <Check size={17} color={destaque} style={{ position: 'absolute', top: 10, right: 10 }} /> : null}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ ...painel, ...entradaItem(passo, configuracoes.paineis[0] ?? 0) }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <span style={{ fontSize: 21, fontWeight: 600, color: texto }}>Conexões salvas</span>
              <span style={{ fontSize: 15, color: secundario }}>Ficam guardadas na sua conta. A senha fica no servidor e nunca volta para o navegador.</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 9, border: `1.5px solid ${bordaForte}`, fontSize: 15, fontWeight: 550, color: texto }}>
              <Plus size={16} /> Nova conexão
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 12, border: `1.5px solid ${borda}`, overflow: 'hidden' }}>
            {conexoes.map(({ nome, url, emUso }, indice) => (
              <div key={nome} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 16px', borderTop: indice === 0 ? 'none' : `1.5px solid ${borda}` }}>
                <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 600, color: texto }}>
                    {nome}
                    {emUso ? <span style={{ fontSize: 12, fontWeight: 500, padding: '2px 8px', borderRadius: 6, background: destaqueSuave, color: destaque }}>Em uso</span> : null}
                  </span>
                  <span style={{ fontFamily: fontes.numero, fontSize: 13, color: secundario }}>{url}</span>
                </span>
                {emUso ? null : <span style={{ padding: '6px 12px', borderRadius: 8, border: `1.5px solid ${bordaForte}`, fontSize: 14, fontWeight: 550, color: texto }}>Conectar</span>}
                <Pencil size={16} color={secundario} />
                <Trash2 size={16} color={secundario} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </CenaDividida>
  );
}
