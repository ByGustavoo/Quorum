import { CircleCheck, MailWarning, UserPlus } from 'lucide-react';
import { entradaItem, mola, misturar, progresso, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Botao, Selo } from '../componentes/Interface';
import { cenas, contas } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

const perfis = [
  { nome: 'Leitor', contas: '0 contas', descricao: 'Acompanha o dashboard e os relatórios dos bancos que conecta.', permissoes: 3 },
  { nome: 'Analista', contas: '1 conta', descricao: 'Investiga consultas, objetos e acessos do banco, sem alterar nada.', permissoes: 6 },
  { nome: 'Administrador', contas: '1 conta', descricao: 'Tudo o que o Quorum faz, inclusive alterar o banco e administrar as contas.', permissoes: 11 },
];

const lista = [
  { inicial: 'C', nome: 'Conta de demonstração', email: 'demo@quorum.local', voce: true, perfil: 'Administrador', ativa: true, acesso: 'agora há pouco' },
  { inicial: 'R', nome: 'Renan Quaresma Vilhena', email: 'renan.vilhena@empresa-exemplo.com.br', voce: false, perfil: 'Analista', ativa: false, acesso: 'Nunca' },
];

export function Contas() {
  const passo = usePasso();

  return (
    <CenaDividida
      duracao={cenas.contas.duracao}
      ladoTexto="esquerda"
      sobretitulo="ADMINISTRAÇÃO › USUÁRIOS"
      titulo="Cada pessoa"
      tituloDestaque="no perfil certo."
      subtitulo="Leitor, Analista ou Administrador, com convite por e-mail e as permissões ajustadas conta a conta."
      inicioTitulo={contas.titulo}
      inicioCartao={contas.cartao}
      larguraTexto={580}
    >
      <Cartao estilo={{ width: 980, marginLeft: 'auto', padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 20, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 600, color: cores.texto }}>Perfis</span>
            <span style={{ fontSize: 15, color: cores.textoSecundario }}>O ponto de partida das permissões de cada conta</span>
          </span>
          <Botao variante="primario" icone={UserPlus} tamanho={16}>Novo usuário</Botao>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          {perfis.map(({ nome, contas: quantidade, descricao, permissoes }, indice) => {
            const entrada = mola(passo, contas.perfis[indice] ?? 0, 160, 16);
            const barra = progresso(passo, (contas.perfis[indice] ?? 0) + 6, contas.duracaoBarra);
            return (
              <div
                key={nome}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: '18px 18px',
                  borderRadius: 14,
                  border: `1.5px solid ${indice === 2 ? `${cores.destaque}66` : cores.borda}`,
                  background: indice === 2 ? cores.destaqueSuave : cores.superficieSuave,
                  opacity: entrada,
                  transform: `translateY(${misturar(24, 0, entrada)}px)`,
                }}
              >
                <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 18, fontWeight: 600, color: cores.texto }}>{nome}</span>
                  <span style={{ fontSize: 14, color: cores.textoSecundario }}>{quantidade}</span>
                </span>
                <span style={{ fontSize: 14, lineHeight: 1.4, color: cores.textoSecundario, minHeight: 58 }}>{descricao}</span>
                <span style={{ height: 6, borderRadius: 3, background: cores.neutroSuave, overflow: 'hidden' }}>
                  <span style={{ display: 'block', width: `${(permissoes / 11) * 100 * barra}%`, height: '100%', background: cores.grafico }} />
                </span>
                <span style={{ fontFamily: fontes.numero, fontSize: 14, color: cores.textoSecundario }}>{Math.round(permissoes * barra)} de 11 permissões</span>
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', borderRadius: 14, border: `1.5px solid ${cores.borda}`, overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr 1.1fr 1fr', gap: 14, padding: '12px 20px', borderBottom: `1.5px solid ${cores.borda}`, fontSize: 14, color: cores.textoSecundario }}>
            <span>Usuário</span>
            <span>Perfil</span>
            <span>Situação</span>
            <span>Último acesso</span>
          </div>
          {lista.map(({ inicial, nome, email, voce, perfil, ativa, acesso }, indice) => (
            <div
              key={email}
              style={{
                display: 'grid',
                gridTemplateColumns: '2.2fr 1fr 1.1fr 1fr',
                alignItems: 'center',
                gap: 14,
                padding: '14px 20px',
                borderTop: indice === 0 ? 'none' : `1.5px solid ${cores.borda}`,
                ...entradaItem(passo, contas.contas[indice] ?? 0, 10),
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: '50%', flexShrink: 0, background: voce ? cores.destaqueSuave : cores.neutroSuave, color: voce ? cores.destaque : cores.textoSecundario, fontSize: 15, fontWeight: 600 }}>
                  {inicial}
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 600, color: cores.texto }}>
                    {nome}
                    {voce ? <Selo tom="destaque" tamanho={12}>Você</Selo> : null}
                  </span>
                  <span style={{ fontFamily: fontes.numero, fontSize: 13, color: cores.textoSecundario, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</span>
                </span>
              </span>
              <span style={{ fontSize: 15, color: cores.texto }}>{perfil}</span>
              <span>{ativa ? <Selo tom="sucesso" icone={CircleCheck} tamanho={14}>Ativa</Selo> : <Selo tom="aviso" icone={MailWarning} tamanho={14}>Convite expirado</Selo>}</span>
              <span style={{ fontSize: 15, color: cores.textoSecundario }}>{acesso}</span>
            </div>
          ))}
        </div>
      </Cartao>
    </CenaDividida>
  );
}
