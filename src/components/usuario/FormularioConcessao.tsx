import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, Globe, TriangleAlert, UserRound, UsersRound } from 'lucide-react';
import { CaixaMarcacao, CampoSelecao, GrupoOpcoes, Interruptor, Nota } from '@/components/ui';
import type { OpcaoSelecao } from '@/components/ui';
import type { ObjetoComPermissoesDTO, Privilegio } from '@/types';
import { podeConcederNoObjeto, podeRevogarConcessoes } from '@/constants/usuario/capacidadeAlteracoes';
import { objetosDoAlvo } from '@/constants/usuario/aplicacaoAlteracoes';
import {
  aceitaColunas,
  ajustarAoAlvo,
  alvoDosCampos,
  camposDaConcessao,
  colunasDisponiveis,
  faltaUsageNoEsquema,
  operacoesDaConcessao,
  privilegiosDisponiveis,
  rotuloTipoDeTodos,
  tiposDeTodos,
  validarConcessao,
} from '@/constants/usuario/formularioConcessao';
import type { AcaoDaConcessao, AlcanceDaConcessao, CamposConcessao } from '@/constants/usuario/formularioConcessao';
import { efeitoDoPrivilegio, esquemasDasPermissoes, rotuloTipoObjetoPermissao, sujeitosDasPermissoes } from '@/constants/usuario/permissoes';
import { iconeDoTipoObjetoPermissao } from './SeloSituacaoPermissao';
import type { PropriedadesDoFormulario } from './formularioAlteracao';
import estilos from './FormularioAlteracao.module.css';
import { PUBLICO, nomeCompleto } from '@/constants/usuario/usuario';

interface FormularioConcessaoProps extends PropriedadesDoFormulario {
  inicial: Partial<CamposConcessao>;
}

const opcoesDeAcao: { valor: AcaoDaConcessao; rotulo: string }[] = [
  { valor: 'CONCEDER', rotulo: 'Conceder' },
  { valor: 'REVOGAR', rotulo: 'Revogar' },
];

const opcoesDeAlcance: { valor: AlcanceDaConcessao; rotulo: string }[] = [
  { valor: 'OBJETO', rotulo: 'Um objeto' },
  { valor: 'ESQUEMA', rotulo: 'Todos de um esquema' },
];

type IndiceDoFormulario = FormularioConcessaoProps['estado']['indice'];
type ErrosDaConcessao = ReturnType<typeof validarConcessao>;

interface EdicaoDaConcessao {
  campos: CamposConcessao;
  mudar: (mudanca: Partial<CamposConcessao>) => void;
  erros: Partial<ErrosDaConcessao>;
}

function capacidadeDaConcessao(campos: CamposConcessao, indice: IndiceDoFormulario, alcancados: ObjetoComPermissoesDTO[]) {
  if (campos.privilegios.length === 0) return null;
  if (campos.acao === 'CONCEDER') {
    return alcancados.map((objeto) => podeConcederNoObjeto(indice, objeto, campos.privilegios)).find((item) => !item.permitido) ?? null;
  }
  const operacao = operacoesDaConcessao(campos, indice)[0];
  if (operacao?.tipo !== 'REVOGAR') return null;
  const resultado = podeRevogarConcessoes(indice, operacao.concedentes);
  return resultado.permitido ? null : resultado;
}

function useOpcoesDaConcessao(indice: IndiceDoFormulario) {
  const opcoesPapel = useMemo(
    (): OpcaoSelecao[] => [
      ...sujeitosDasPermissoes(indice).map((papel) => ({
        valor: papel.nome,
        rotulo: papel.nome,
        descricao: `${papel.login ? 'Usuário' : 'Grupo'}${papel.superusuario ? ' superusuário' : ''}`,
        icone: papel.login ? UserRound : UsersRound,
      })),
      { valor: PUBLICO, rotulo: PUBLICO, descricao: 'Todos os papéis, os de hoje e os que vierem', icone: Globe },
    ],
    [indice],
  );
  const opcoesObjeto = useMemo(
    (): OpcaoSelecao[] =>
      indice.ordenados.map((objeto) => ({
        valor: objeto.id,
        rotulo: nomeCompleto(objeto),
        descricao: rotuloTipoObjetoPermissao[objeto.tipo],
        icone: iconeDoTipoObjetoPermissao[objeto.tipo],
      })),
    [indice],
  );
  return { opcoesPapel, opcoesObjeto };
}

function ErroDoGrupo({ mensagem }: { mensagem: string | undefined }) {
  if (!mensagem) return null;
  return (
    <p className={estilos.erroDoGrupo} role="alert">
      <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
      {mensagem}
    </p>
  );
}

export function FormularioConcessao({ idFormulario, estado, aoRevisar, inicial }: FormularioConcessaoProps) {
  const { indice } = estado;
  const [campos, setCampos] = useState<CamposConcessao>(() => ajustarAoAlvo(camposDaConcessao(inicial), indice));
  const [tentou, setTentou] = useState(false);
  const erros = validarConcessao(campos, indice);
  const alvo = alvoDosCampos(campos, indice);
  const objetosAlcancados = useMemo(() => (alvo ? objetosDoAlvo(indice.dados, alvo) : []), [alvo, indice.dados]);
  const capacidade = useMemo(() => (alvo ? capacidadeDaConcessao(campos, indice, objetosAlcancados) : null), [alvo, campos, indice, objetosAlcancados]);
  const { opcoesPapel, opcoesObjeto } = useOpcoesDaConcessao(indice);

  const mudar = (mudanca: Partial<CamposConcessao>) => setCampos((atuais) => ajustarAoAlvo({ ...atuais, ...mudanca }, indice));
  const edicao: EdicaoDaConcessao = { campos, mudar, erros: tentou ? erros : {} };

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    setTentou(true);
    if (Object.keys(erros).length > 0 || capacidade) return;
    aoRevisar({ operacoes: operacoesDaConcessao(campos, indice), origem: 'FORMULARIO' });
  };

  return (
    <form id={idFormulario} className={estilos.formulario} onSubmit={enviar} noValidate>
      <div className={estilos.secao}>
        <GrupoOpcoes rotulo="O que fazer" opcoes={opcoesDeAcao} valor={campos.acao} aoMudar={(acao) => mudar({ acao })} />
        <CampoSelecao
          rotulo={campos.acao === 'CONCEDER' ? 'Para quem' : 'De quem'}
          obrigatorio
          opcoes={opcoesPapel}
          valor={campos.beneficiario}
          aoMudar={(beneficiario) => mudar({ beneficiario })}
          erro={edicao.erros.beneficiario}
          dica={
            campos.beneficiario === PUBLICO
              ? 'PUBLIC vale para todos os papéis, inclusive os criados depois.'
              : 'Conceda a um grupo, e não a cada usuário, quando mais de um papel precisa do mesmo acesso.'
          }
        />
      </div>

      <SecaoOnde edicao={edicao} indice={indice} opcoesObjeto={opcoesObjeto} alcancados={objetosAlcancados.length} />
      <SecaoPrivilegios edicao={edicao} indice={indice} />
      {aceitaColunas(campos, indice) || campos.porColuna ? <SecaoColunas edicao={edicao} indice={indice} /> : null}
      {campos.acao === 'CONCEDER' ? <SecaoDoRepasse edicao={edicao} semUsage={faltaUsageNoEsquema(campos, indice)} /> : null}

      {capacidade ? (
        <Nota tom={tentou ? 'erro' : 'aviso'} icone={TriangleAlert} role={tentou ? 'alert' : undefined}>
          {capacidade.motivo}
        </Nota>
      ) : null}
    </form>
  );
}

interface SecaoOndeProps {
  edicao: EdicaoDaConcessao;
  indice: IndiceDoFormulario;
  opcoesObjeto: OpcaoSelecao[];
  alcancados: number;
}

function SecaoOnde({ edicao, indice, opcoesObjeto, alcancados }: SecaoOndeProps) {
  const { campos, mudar, erros } = edicao;
  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Onde</legend>
      </div>
      <GrupoOpcoes rotulo="Alcance" opcoes={opcoesDeAlcance} valor={campos.alcance} aoMudar={(alcance) => mudar({ alcance })} />
      {campos.alcance === 'OBJETO' ? (
        <CampoSelecao
          rotulo="Objeto"
          rotuloOculto
          obrigatorio
          textoVazio="Escolha o objeto"
          opcoes={opcoesObjeto}
          valor={campos.objeto}
          aoMudar={(objeto) => mudar({ objeto })}
          erro={erros.objeto}
        />
      ) : (
        <div className={estilos.grade}>
          <CampoSelecao
            rotulo="Esquema"
            obrigatorio
            opcoes={esquemasDasPermissoes(indice).map((esquema) => ({ valor: esquema, rotulo: esquema }))}
            valor={campos.esquema}
            aoMudar={(esquema) => mudar({ esquema })}
            erro={erros.esquema}
          />
          <CampoSelecao
            rotulo="Tipo de objeto"
            opcoes={tiposDeTodos.map((tipo) => ({ valor: tipo, rotulo: rotuloTipoDeTodos[tipo] }))}
            valor={campos.tipoDeObjeto}
            aoMudar={(tipo) => tipo && mudar({ tipoDeObjeto: tipo })}
            dica={campos.esquema ? `Alcança os ${alcancados} que existem hoje. Para os que vierem, use um privilégio padrão.` : undefined}
          />
        </div>
      )}
    </fieldset>
  );
}

function tipoDoObjetoEscolhido(campos: CamposConcessao, indice: IndiceDoFormulario) {
  const escolhido = campos.objeto ? indice.objetos.get(campos.objeto) : undefined;
  if (escolhido) return escolhido.tipo;
  if (campos.tipoDeObjeto === 'SEQUENCIAS') return 'SEQUENCIA';
  return campos.tipoDeObjeto === 'FUNCOES' ? 'FUNCAO' : 'TABELA';
}

function SecaoPrivilegios({ edicao, indice }: { edicao: EdicaoDaConcessao; indice: IndiceDoFormulario }) {
  const { campos, mudar, erros } = edicao;
  const disponiveis = privilegiosDisponiveis(campos, indice);
  if (disponiveis.length === 0) return null;
  const tipo = tipoDoObjetoEscolhido(campos, indice);

  const alternar = (privilegio: Privilegio, marcado: boolean) =>
    mudar({ privilegios: marcado ? [...campos.privilegios, privilegio] : campos.privilegios.filter((item) => item !== privilegio) });

  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Privilégios</legend>
      </div>
      <div className={estilos.grupoMarcacoes}>
        {disponiveis.map((privilegio) => (
          <CaixaMarcacao
            key={privilegio}
            marcada={campos.privilegios.includes(privilegio)}
            aoMudar={(marcado) => alternar(privilegio, marcado)}
            descricao={efeitoDoPrivilegio(privilegio, tipo)}
            codigo
          >
            {privilegio}
          </CaixaMarcacao>
        ))}
      </div>
      <ErroDoGrupo mensagem={erros.privilegios} />
    </fieldset>
  );
}

function SecaoColunas({ edicao, indice }: { edicao: EdicaoDaConcessao; indice: IndiceDoFormulario }) {
  const { campos, mudar, erros } = edicao;
  const alternar = (coluna: string, marcada: boolean) =>
    mudar({ colunas: marcada ? [...campos.colunas, coluna] : campos.colunas.filter((item) => item !== coluna) });

  return (
    <fieldset className={estilos.secao}>
      <Interruptor ligado={campos.porColuna} aoMudar={(porColuna) => mudar({ porColuna })}>
        Só em algumas colunas
      </Interruptor>
      {campos.porColuna ? (
        <>
          <div className={`${estilos.grupoMarcacoes} ${estilos.tres}`}>
            {colunasDisponiveis(campos, indice).map((coluna) => (
              <CaixaMarcacao key={coluna} marcada={campos.colunas.includes(coluna)} aoMudar={(marcada) => alternar(coluna, marcada)} codigo>
                {coluna}
              </CaixaMarcacao>
            ))}
          </div>
          <ErroDoGrupo mensagem={erros.colunas} />
        </>
      ) : null}
    </fieldset>
  );
}

function SecaoDoRepasse({ edicao, semUsage }: { edicao: EdicaoDaConcessao; semUsage: string | null }) {
  const { campos, mudar } = edicao;
  return (
    <fieldset className={estilos.secao}>
      {semUsage ? (
        <CaixaMarcacao
          marcada={campos.usageNoEsquema}
          aoMudar={(usageNoEsquema) => mudar({ usageNoEsquema })}
          descricao={`${campos.beneficiario} não tem USAGE em ${semUsage}: sem ele, o PostgreSQL recusa o acesso antes de olhar o objeto.`}
        >
          Conceder também USAGE no esquema {semUsage}
        </CaixaMarcacao>
      ) : null}
      {campos.beneficiario !== PUBLICO ? (
        <CaixaMarcacao
          marcada={campos.repassavel}
          aoMudar={(repassavel) => mudar({ repassavel })}
          descricao="WITH GRANT OPTION: ele pode repassar o acesso a quem quiser. Em Permissões, isso vira um ponto de atenção."
        >
          Pode repassar a outros
        </CaixaMarcacao>
      ) : null}
    </fieldset>
  );
}
