import { ArrowRight, Eye } from 'lucide-react';
import { pressao, usePasso } from '../animacao';
import { Cartao } from '../componentes/Cartao';
import { CenaDividida } from '../componentes/CenaDividida';
import { Cursor } from '../componentes/Cursor';
import { EstadoDoBotao } from '../componentes/EstadoDoBotao';
import { MarcaQuorum } from '../componentes/MarcaQuorum';
import { acesso, cenas, EMAIL_DEMONSTRACAO, passoDaLetraEmail, passoDaLetraSenha, TAMANHO_SENHA } from '../linhaDoTempo';
import { cores, fontes } from '../tema';

function letrasDigitadas(passo: number, total: number, passoDaLetra: (indice: number) => number): number {
  let quantidade = 0;
  for (let indice = 0; indice < total; indice += 1) if (passo >= passoDaLetra(indice)) quantidade = indice + 1;
  return quantidade;
}

function Campo({ rotulo, valor, foco, caret, placeholder, icone }: { rotulo: string; valor: string; foco: boolean; caret: boolean; placeholder: string; icone?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <span style={{ fontSize: 19, fontWeight: 600, color: cores.texto }}>{rotulo}</span>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 56,
          padding: '0 18px',
          borderRadius: 10,
          background: cores.superficieSuave,
          border: `1.5px solid ${foco ? cores.destaque : cores.bordaControle}`,
          boxShadow: foco ? '0 0 0 4px rgba(91, 156, 255, 0.25)' : undefined,
          fontFamily: fontes.numero,
          fontSize: 20,
          color: valor ? cores.texto : cores.textoTerciario,
        }}
      >
        <span style={{ fontFamily: valor ? fontes.numero : fontes.interface, letterSpacing: icone && valor ? '0.12em' : undefined }}>{valor || placeholder}</span>
        {caret ? <span style={{ width: 2, height: 24, marginLeft: 2, background: cores.destaque }} /> : null}
        {icone ? <Eye size={20} strokeWidth={2} style={{ marginLeft: 'auto', color: cores.textoSecundario }} /> : null}
      </div>
    </div>
  );
}

export function Acesso() {
  const passo = usePasso();
  const letrasEmail = letrasDigitadas(passo, EMAIL_DEMONSTRACAO.length, passoDaLetraEmail);
  const letrasSenha = letrasDigitadas(passo, TAMANHO_SENHA, passoDaLetraSenha);
  const focoEmail = passo >= acesso.email - 4 && passo < acesso.senha - 2;
  const focoSenha = passo >= acesso.senha - 2 && passo < acesso.clique;
  const piscar = Math.floor(passo / 8) % 2 === 0;

  return (
    <CenaDividida
      duracao={cenas.acesso.duracao}
      ladoTexto="esquerda"
      sobretitulo="ACESSO"
      titulo="Seguro desde"
      tituloDestaque="a primeira tela."
      subtitulo="Login com bloqueio após tentativas erradas e recuperação de senha em três etapas, sem revelar se um e-mail tem conta."
      inicioTitulo={acesso.titulo}
      inicioCartao={acesso.cartao}
      larguraTexto={600}
      sobreposicao={<Cursor de={{ x: 1640, y: 1000 }} paradas={[{ x: 1420, y: 780, clique: acesso.clique }]} saida={acesso.sucesso + 6} />}
    >
      <Cartao estilo={{ width: 640, marginLeft: 'auto', marginRight: 40, padding: '48px 56px', display: 'flex', flexDirection: 'column', gap: 26, fontFamily: fontes.interface }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginBottom: 6 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MarcaQuorum tamanho={40} />
            <span style={{ fontFamily: fontes.marca, fontSize: 30, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>Quorum</span>
          </span>
          <span style={{ fontFamily: fontes.interface, fontSize: 34, fontWeight: 600, color: cores.texto, letterSpacing: '-0.02em' }}>Bem-vindo ao Quorum</span>
          <span style={{ fontSize: 19, lineHeight: 1.4, color: cores.textoSecundario, textAlign: 'center' }}>
            Entre para acompanhar o desempenho das consultas do seu PostgreSQL e encontrar o que as deixa lentas.
          </span>
        </div>
        <Campo rotulo="E-mail" valor={EMAIL_DEMONSTRACAO.slice(0, letrasEmail)} foco={focoEmail} caret={focoEmail && piscar} placeholder="voce@empresa.com" />
        <Campo rotulo="Senha" valor={'•'.repeat(letrasSenha)} foco={focoSenha} caret={focoSenha && piscar} placeholder="" icone />
        <span style={{ alignSelf: 'flex-end', marginTop: -10, fontSize: 18, color: cores.destaque }}>Esqueceu sua senha?</span>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            height: 58,
            borderRadius: 11,
            background: cores.acao,
            color: '#ffffff',
            fontSize: 21,
            fontWeight: 600,
            transform: `scale(${pressao(passo, acesso.clique)})`,
            boxShadow: '0 10px 26px -12px rgba(47, 107, 240, 0.8)',
          }}
        >
          <EstadoDoBotao clique={acesso.clique} sucesso={acesso.sucesso}>
            <>
              Entrar <ArrowRight size={21} strokeWidth={2.2} />
            </>
          </EstadoDoBotao>
        </span>
      </Cartao>
    </CenaDividida>
  );
}
