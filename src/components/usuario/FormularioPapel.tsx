import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FilePlus2,
  Plus,
  ServerCog,
  Sparkles,
  TriangleAlert,
  UsersRound,
  X,
} from 'lucide-react';
import { MedidorForcaSenha } from '@/components/recuperacao/MedidorForcaSenha';
import {
  Botao,
  BotaoIcone,
  CaixaMarcacao,
  CampoSelecao,
  CampoSenha,
  CampoTexto,
  GrupoOpcoes,
  Interruptor,
  Nota,
} from '@/components/ui';
import type { PapelDTO, TipoPapel } from '@/types';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import {
  ehSuperusuarioNoContexto,
  motivoDoAtributo,
  podeAlterarAtributosDoPapel,
  podeMudarParticipacao,
  podeRenomearPapel,
} from '@/constants/usuario/capacidadeAlteracoes';
import type { ContextoDaCapacidade } from '@/constants/usuario/capacidadeAlteracoes';
import { listarNomes } from '@/constants/usuario/efeitoAlteracoes';
import { avaliarForcaSenha } from '@/constants/autenticacao/forcaSenha';
import {
  atributosDoFormulario,
  avisoDoLimite,
  camposDoModelo,
  camposDoPapel,
  configuracaoNova,
  criadoresDoEsquema,
  descricaoModeloDePapel,
  dicaDoNome,
  gruposDisponiveis,
  hojeComoData,
  modeloComEsquema,
  modelosDePapel,
  operacoesDoFormularioPapel,
  ordemDosCamposPapel,
  palavraAtributoDoFormulario,
  rotuloAtributoDoFormulario,
  rotuloModeloDePapel,
  tipoDoModelo,
  usuariosDisponiveis,
  validarCamposPapel,
} from '@/constants/usuario/formularioPapel';
import type { AtributoDoFormulario, CamposPapel, ModeloDePapel, ParticipacaoNoFormulario } from '@/constants/usuario/formularioPapel';
import { efeitoDoAtributo } from '@/constants/usuario/papeis';
import { esquemasDasPermissoes } from '@/constants/usuario/permissoes';
import { useCopiaConfirmada } from '@/hooks/useCopiaConfirmada';
import { gerarSenha } from '@/utils/geradorSenha';
import { verificadorScram } from '@/utils/scram';
import { focarPrimeiroErro } from './formularioAlteracao';
import type { PropriedadesDoFormulario } from './formularioAlteracao';
import estilos from './FormularioAlteracao.module.css';

const iconeDoModelo: Record<ModeloDePapel, LucideIcon> = {
  EM_BRANCO: FilePlus2,
  GRUPO_DE_LEITURA: UsersRound,
  APLICACAO: ServerCog,
  LEITURA: BookOpen,
};

const efeitoDoAtributoDoFormulario: Record<AtributoDoFormulario, string> = {
  superusuario: efeitoDoAtributo.SUPERUSUARIO,
  criaBancos: efeitoDoAtributo.CRIA_BANCOS,
  criaPapeis: efeitoDoAtributo.CRIA_PAPEIS,
  replicacao: efeitoDoAtributo.REPLICACAO,
  ignoraRls: efeitoDoAtributo.IGNORA_RLS,
  herda: 'Recebe as permissões dos grupos de que participa sem precisar de SET ROLE.',
};

const opcoesDeTipo: { valor: TipoPapel; rotulo: string }[] = [
  { valor: 'USUARIO', rotulo: 'Usuário' },
  { valor: 'GRUPO', rotulo: 'Grupo' },
];

interface FormularioPapelProps extends PropriedadesDoFormulario {
  original: PapelDTO | null;
  trocarSenha: boolean;
}


interface EdicaoDoPapel {
  campos: CamposPapel;
  mudar: (mudanca: Partial<CamposPapel>) => void;
  erro: (campo: string) => string | undefined;
  tocar: (campo: string) => void;
}

function esquemaInicial(esquemas: string[]): string | null {
  return esquemas.includes('public') ? 'public' : (esquemas[0] ?? null);
}

function atributosAvancadosLigados(original: PapelDTO | null): boolean {
  if (!original) return false;
  return atributosDoFormulario.some((atributo) => atributo !== 'herda' && original[atributo]) || !original.herda;
}

export function FormularioPapel({ idFormulario, estado, aoRevisar, aoOcupar, original, trocarSenha }: FormularioPapelProps) {
  const formulario = useRef<HTMLFormElement>(null);
  const esquemas = useMemo(() => esquemasDasPermissoes(estado.indice), [estado.indice]);
  const [campos, setCampos] = useState<CamposPapel>(() =>
    original ? { ...camposDoPapel(original), definirSenha: trocarSenha } : camposDoModelo('EM_BRANCO', null, esquemaInicial(esquemas)),
  );
  const [tentou, setTentou] = useState(false);
  const [tocados, setTocados] = useState<Set<string>>(new Set());
  const [semMudancas, setSemMudancas] = useState(false);

  const contexto: ContextoDaCapacidade = { ator: estado.papeis.papelDaConexao, papeis: estado.papeis.papeis };
  const hoje = hojeComoData(new Date(estado.papeis.geradoEm));
  const erros = validarCamposPapel(campos, { papeis: estado.papeis.papeis, original, hoje });
  const usuario = campos.tipo === 'USUARIO';
  const soSenha = trocarSenha && original !== null;

  const mudar = (mudanca: Partial<CamposPapel>) => {
    setSemMudancas(false);
    setCampos((atuais) => ({ ...atuais, ...mudanca }));
  };

  const edicao: EdicaoDoPapel = {
    campos,
    mudar,
    erro: (campo) => (tentou || tocados.has(campo) ? erros[campo] : undefined),
    tocar: (campo) => setTocados((atuais) => (atuais.has(campo) ? atuais : new Set(atuais).add(campo))),
  };

  const escolherModelo = (modelo: ModeloDePapel) => {
    setSemMudancas(false);
    setCampos((atuais) => camposDoModelo(modelo, atuais, atuais.esquema ?? esquemaInicial(esquemas)));
  };

  const calcularVerificador = async (): Promise<string | null> => {
    if (!usuario || !campos.definirSenha || !campos.senha) return null;
    aoOcupar(true);
    try {
      return await verificadorScram(campos.senha);
    } finally {
      aoOcupar(false);
    }
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setTentou(true);
    if (Object.keys(erros).length > 0) {
      focarPrimeiroErro(formulario.current, ordemDosCamposPapel(campos), erros);
      return;
    }
    const verificador = await calcularVerificador();
    const operacoes = operacoesDoFormularioPapel({ campos, original, permissoes: estado.permissoes, verificador });
    if (operacoes.length === 0) {
      setSemMudancas(true);
      return;
    }
    aoRevisar({ operacoes, origem: campos.modelo === 'EM_BRANCO' ? 'FORMULARIO' : 'MODELO' });
  };

  const secaoSenha = usuario ? <SecaoSenha edicao={edicao} original={original} soSenha={soSenha} hoje={hoje} /> : null;

  return (
    <form id={idFormulario} ref={formulario} className={estilos.formulario} onSubmit={(evento) => void enviar(evento)} noValidate>
      {semMudancas ? (
        <Nota tom="info" role="status">
          Nada mudou: altere algum campo para revisar.
        </Nota>
      ) : null}

      {soSenha ? (
        secaoSenha
      ) : (
        <>
          {!original ? <SecaoModelo idFormulario={idFormulario} modelo={campos.modelo} aoEscolher={escolherModelo} /> : null}
          <SecaoIdentificacao
            edicao={edicao}
            original={original}
            esquemas={esquemas}
            criadores={campos.esquema ? criadoresDoEsquema(estado.permissoes, campos.esquema) : []}
            erroDoEsquema={tentou ? erros.esquema : undefined}
            contexto={contexto}
          />
          {secaoSenha}
          {!original ? <SecaoParticipacoes edicao={edicao} papeis={estado.papeis.papeis} contexto={contexto} /> : null}
          <SecaoConfiguracoes edicao={edicao} erros={tentou ? erros : {}} />
          <SecaoAtributos idFormulario={idFormulario} edicao={edicao} original={original} contexto={contexto} />
        </>
      )}
    </form>
  );
}

interface SecaoSenhaProps {
  edicao: EdicaoDoPapel;
  original: PapelDTO | null;
  soSenha: boolean;
  hoje: string;
}

function SecaoSenha({ edicao, original, soSenha, hoje }: SecaoSenhaProps) {
  const { campos, mudar, erro, tocar } = edicao;
  const notificacoes = useNotificacoes();
  const [gerada, setGerada] = useState(false);
  const { copiado: copiada, copiar, esquecer } = useCopiaConfirmada();
  const forca = campos.senha ? avaliarForcaSenha(campos.senha, [campos.nome]) : null;

  const gerar = () => {
    mudar({ senha: gerarSenha(), definirSenha: true });
    setGerada(true);
    esquecer();
  };

  const copiarSenha = async () => {
    if (await copiar(campos.senha)) return;
    notificacoes.erro('Não foi possível copiar a senha!', 'O navegador bloqueou a área de transferência. Mostre a senha no campo e copie por lá.');
  };

  const dicaDaSenha = forca
    ? `${forca.rotulo}. ${forca.orientacao.replace('do seu e-mail', 'do nome do papel')}`
    : original
      ? undefined
      : 'Opcional: sem senha, o papel só entra pelos métodos do pg_hba.conf que não pedem senha.';

  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Senha e acesso</legend>
        <p className={estilos.descricaoSecao}>
          A senha nunca sai do navegador: o Quorum calcula o verificador SCRAM-SHA-256, que é o que o banco guarda.
        </p>
      </div>
      {original && !soSenha ? (
        <Interruptor ligado={campos.definirSenha} aoMudar={(ligado) => mudar({ definirSenha: ligado, senha: ligado ? campos.senha : '' })}>
          Definir uma nova senha
        </Interruptor>
      ) : null}
      {campos.definirSenha ? (
        <div className={estilos.senha} data-campo="senha">
          <CampoSenha
            rotulo={original ? 'Nova senha' : 'Senha'}
            preenchimentoAutomatico="new-password"
            value={campos.senha}
            onChange={(evento) => {
              setGerada(false);
              mudar({ senha: evento.target.value });
            }}
            onBlur={() => tocar('senha')}
            erro={erro('senha')}
            dica={dicaDaSenha}
            complemento={campos.senha ? <MedidorForcaSenha forca={forca} /> : null}
          />
          <div className={estilos.senhaGerada}>
            <Botao variante="secundario" tamanho="sm" icone={Sparkles} onClick={gerar}>
              Gerar senha forte
            </Botao>
            {gerada && campos.senha ? (
              <>
                <Botao variante="terciario" tamanho="sm" icone={copiada ? Check : Copy} onClick={() => void copiarSenha()}>
                  {copiada ? 'Copiada' : 'Copiar a senha'}
                </Botao>
                <span>Guarde-a agora: depois de executar, nem o Quorum nem o banco a mostram de novo.</span>
              </>
            ) : null}
            <span className="visualmente-oculto" role="status">
              {copiada ? 'Senha copiada para a área de transferência.' : ''}
            </span>
          </div>
        </div>
      ) : null}
      <div className={estilos.grade}>
        <div data-campo="validade">
          <CampoTexto
            type="date"
            rotulo="Validade da senha"
            value={campos.validade}
            min={hoje}
            onChange={(evento) => mudar({ validade: evento.target.value })}
            onBlur={() => tocar('validade')}
            erro={erro('validade')}
            dica="Em branco, a senha não vence."
          />
        </div>
        {!soSenha ? (
          <div data-campo="limite">
            <CampoTexto
              rotulo="Limite de conexões"
              inputMode="numeric"
              value={campos.limite}
              onChange={(evento) => mudar({ limite: evento.target.value.replace(/\D/g, '') })}
              onBlur={() => tocar('limite')}
              erro={erro('limite')}
              dica={avisoDoLimite(campos.limite) ?? 'Em branco, sem limite próprio.'}
              placeholder="Sem limite"
            />
          </div>
        ) : null}
      </div>
    </fieldset>
  );
}

interface SecaoModeloProps {
  idFormulario: string;
  modelo: ModeloDePapel;
  aoEscolher: (modelo: ModeloDePapel) => void;
}

function SecaoModelo({ idFormulario, modelo: escolhido, aoEscolher }: SecaoModeloProps) {
  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Começar de</legend>
        <p className={estilos.descricaoSecao}>Um modelo já traz o tipo, os limites e as permissões do caso mais comum.</p>
      </div>
      <div className={estilos.modelos}>
        {modelosDePapel.map((modelo) => {
          const Icone = iconeDoModelo[modelo];
          return (
            <label key={modelo} className={estilos.modelo}>
              <input
                type="radio"
                name={`${idFormulario}-modelo`}
                className={estilos.entradaModelo}
                checked={escolhido === modelo}
                onChange={() => aoEscolher(modelo)}
              />
              <span className={estilos.iconeModelo} aria-hidden="true">
                <Icone size={16} strokeWidth={2} />
              </span>
              <span className={estilos.rotuloModelo}>{rotuloModeloDePapel[modelo]}</span>
              <span className={estilos.descricaoModelo}>{descricaoModeloDePapel[modelo]}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface SecaoIdentificacaoProps {
  edicao: EdicaoDoPapel;
  original: PapelDTO | null;
  esquemas: string[];
  criadores: string[];
  erroDoEsquema: string | undefined;
  contexto: ContextoDaCapacidade;
}

function SecaoIdentificacao({ edicao, original, esquemas, criadores, erroDoEsquema, contexto }: SecaoIdentificacaoProps) {
  const { campos, mudar, erro, tocar } = edicao;
  const renomear = original ? podeRenomearPapel(contexto, original.nome) : { permitido: true, motivo: null };
  const dicaDoNomeDoPapel = !renomear.permitido
    ? (renomear.motivo ?? undefined)
    : (dicaDoNome(campos.nome) ?? 'Vale para o servidor inteiro, não só para este banco.');

  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Identificação</legend>
      </div>
      {tipoDoModelo(campos.modelo) === null ? (
        <GrupoOpcoes rotulo="Tipo de papel" opcoes={opcoesDeTipo} valor={campos.tipo} aoMudar={(tipo) => mudar({ tipo })} />
      ) : null}
      <div className={estilos.grade}>
        <div data-campo="nome">
          <CampoTexto
            rotulo="Nome"
            required
            value={campos.nome}
            onChange={(evento) => mudar({ nome: evento.target.value })}
            onBlur={() => tocar('nome')}
            erro={erro('nome')}
            dica={dicaDoNomeDoPapel}
            readOnly={!renomear.permitido}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={campos.tipo === 'USUARIO' ? 'ana_silva' : 'leitura_financeiro'}
          />
        </div>
        <CampoTexto
          rotulo="Descrição"
          value={campos.descricao}
          onChange={(evento) => mudar({ descricao: evento.target.value })}
          dica="Opcional. Fica no banco, com COMMENT ON ROLE."
          maxLength={300}
        />
        {modeloComEsquema(campos.modelo) ? (
          <div data-campo="esquema" className={estilos.inteira}>
            <CampoSelecao
              rotulo="Esquema"
              opcoes={esquemas.map((esquema) => ({ valor: esquema, rotulo: esquema }))}
              valor={campos.esquema}
              aoMudar={(esquema) => mudar({ esquema })}
              erro={erroDoEsquema}
              dica={
                campos.esquema && criadores.length > 0
                  ? `O que ${listarNomes(criadores)} criar ali também chega a ele, pelo privilégio padrão.`
                  : undefined
              }
            />
          </div>
        ) : null}
      </div>
    </fieldset>
  );
}

interface SecaoParticipacoesProps {
  edicao: EdicaoDoPapel;
  papeis: PapelDTO[];
  contexto: ContextoDaCapacidade;
}

function SecaoParticipacoes({ edicao, papeis, contexto }: SecaoParticipacoesProps) {
  const usuario = edicao.campos.tipo === 'USUARIO';
  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>{usuario ? 'Participa de' : 'Membros'}</legend>
        <p className={estilos.descricaoSecao}>
          {usuario
            ? 'Os grupos de que ele recebe as permissões. Dar acesso por grupo é mais fácil de manter do que papel a papel.'
            : 'Os usuários que passam a receber o que o grupo tiver.'}
        </p>
      </div>
      {usuario ? (
        <GruposParaParticipar edicao={edicao} papeis={papeis} contexto={contexto} />
      ) : (
        <MembrosDoGrupo edicao={edicao} papeis={papeis} />
      )}
    </fieldset>
  );
}

function GruposParaParticipar({ edicao, papeis, contexto }: SecaoParticipacoesProps) {
  const { campos, mudar } = edicao;
  const grupos = gruposDisponiveis(papeis, null);
  if (grupos.length === 0) return <p className={estilos.vazio}>O servidor não tem grupos ainda.</p>;

  const alternar = (grupo: string, marcada: boolean) =>
    mudar({
      participacoes: marcada
        ? [...campos.participacoes, { papel: grupo, herda: true, assume: true, administra: false }]
        : campos.participacoes.filter((item) => item.papel !== grupo),
    });

  const mudarParticipacao = (grupo: string, mudanca: Partial<ParticipacaoNoFormulario>) =>
    mudar({ participacoes: campos.participacoes.map((item) => (item.papel === grupo ? { ...item, ...mudanca } : item)) });

  return (
    <ul className={`${estilos.lista} ${estilos.listaRolavel}`}>
      {grupos.map((grupo) => {
        const participacao = campos.participacoes.find((item) => item.papel === grupo.nome);
        const capacidade = podeMudarParticipacao(contexto, grupo.nome);
        return (
          <li key={grupo.nome} className={estilos.itemLista}>
            <CaixaMarcacao
              marcada={participacao !== undefined}
              aoMudar={(marcada) => alternar(grupo.nome, marcada)}
              descricao={grupo.descricao ?? undefined}
              motivoDesabilitada={capacidade.permitido ? null : capacidade.motivo}
              codigo
            >
              {grupo.nome}
            </CaixaMarcacao>
            {participacao ? (
              <div className={estilos.opcoesDoItem}>
                <Interruptor ligado={participacao.herda} aoMudar={(herda) => mudarParticipacao(grupo.nome, { herda })}>
                  Herda as permissões
                </Interruptor>
                <Interruptor ligado={participacao.assume} aoMudar={(assume) => mudarParticipacao(grupo.nome, { assume })}>
                  Pode usar SET ROLE
                </Interruptor>
                <Interruptor ligado={participacao.administra} aoMudar={(administra) => mudarParticipacao(grupo.nome, { administra })}>
                  Concede a outros (ADMIN)
                </Interruptor>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function MembrosDoGrupo({ edicao, papeis }: Omit<SecaoParticipacoesProps, 'contexto'>) {
  const { campos, mudar } = edicao;
  const usuarios = usuariosDisponiveis(papeis, null);
  if (usuarios.length === 0) return <p className={estilos.vazio}>O servidor não tem usuários para pôr no grupo.</p>;

  const alternar = (nome: string, marcada: boolean) =>
    mudar({ membros: marcada ? [...campos.membros, nome] : campos.membros.filter((membro) => membro !== nome) });

  return (
    <ul className={`${estilos.lista} ${estilos.listaRolavel}`}>
      {usuarios.map((membro) => (
        <li key={membro.nome} className={estilos.itemLista}>
          <CaixaMarcacao
            marcada={campos.membros.includes(membro.nome)}
            aoMudar={(marcada) => alternar(membro.nome, marcada)}
            descricao={membro.descricao ?? undefined}
            codigo
          >
            {membro.nome}
          </CaixaMarcacao>
        </li>
      ))}
    </ul>
  );
}

type ConfiguracaoDoPapel = CamposPapel['configuracoes'][number];

interface SecaoConfiguracoesProps {
  edicao: EdicaoDoPapel;
  erros: Record<string, string | undefined>;
}

function SecaoConfiguracoes({ edicao, erros }: SecaoConfiguracoesProps) {
  const { campos, mudar } = edicao;

  const mudarConfiguracao = (chave: string, mudanca: Partial<ConfiguracaoDoPapel>) =>
    mudar({ configuracoes: campos.configuracoes.map((item) => (item.chave === chave ? { ...item, ...mudanca } : item)) });

  return (
    <fieldset className={estilos.secao}>
      <div className={estilos.cabecalhoSecao}>
        <legend className={estilos.tituloSecao}>Configurações próprias</legend>
        <p className={estilos.descricaoSecao}>
          Valem em toda sessão deste papel, com ALTER ROLE … SET. Um statement_timeout evita consultas sem fim.
        </p>
      </div>
      {campos.configuracoes.length > 0 ? (
        <div className={estilos.cabecalhoConfiguracao} aria-hidden="true">
          <span>Parâmetro</span>
          <span>Valor</span>
        </div>
      ) : null}
      {campos.configuracoes.map((configuracao) => (
        <div key={configuracao.chave} className={estilos.configuracao}>
          <div data-campo={`${configuracao.chave}-parametro`}>
            <CampoTexto
              rotulo="Parâmetro"
              rotuloOculto
              value={configuracao.parametro}
              placeholder="statement_timeout"
              autoComplete="off"
              spellCheck={false}
              onChange={(evento) => mudarConfiguracao(configuracao.chave, { parametro: evento.target.value })}
              erro={erros[`${configuracao.chave}-parametro`]}
            />
          </div>
          <div data-campo={`${configuracao.chave}-valor`}>
            <CampoTexto
              rotulo={`Valor de ${configuracao.parametro || 'parâmetro'}`}
              rotuloOculto
              value={configuracao.valor}
              placeholder="30s"
              autoComplete="off"
              spellCheck={false}
              onChange={(evento) => mudarConfiguracao(configuracao.chave, { valor: evento.target.value })}
              erro={erros[`${configuracao.chave}-valor`]}
            />
          </div>
          <BotaoIcone
            icone={X}
            rotulo={`Tirar ${configuracao.parametro || 'esta configuração'}`}
            className={estilos.remover}
            onClick={() => mudar({ configuracoes: campos.configuracoes.filter((item) => item.chave !== configuracao.chave) })}
          />
        </div>
      ))}
      <div className={estilos.acoesDaSecao}>
        <Botao
          variante="secundario"
          tamanho="sm"
          icone={Plus}
          onClick={() => mudar({ configuracoes: [...campos.configuracoes, configuracaoNova()] })}
        >
          Adicionar configuração
        </Botao>
      </div>
    </fieldset>
  );
}

interface SecaoAtributosProps {
  idFormulario: string;
  edicao: EdicaoDoPapel;
  original: PapelDTO | null;
  contexto: ContextoDaCapacidade;
}

function SecaoAtributos({ idFormulario, edicao, original, contexto }: SecaoAtributosProps) {
  const { campos, mudar } = edicao;
  const [avancados, setAvancados] = useState(() => atributosAvancadosLigados(original));
  const permitidos = original ? podeAlterarAtributosDoPapel(contexto, original.nome) : { permitido: true, motivo: null };

  const motivoDoBloqueio = (atributo: AtributoDoFormulario) => {
    const motivo = !permitidos.permitido ? permitidos.motivo : atributo === 'herda' ? null : motivoDoAtributo(contexto, atributo);
    return motivo && campos.atributos[atributo] === (original?.[atributo] ?? atributo === 'herda') ? motivo : null;
  };

  return (
    <fieldset className={estilos.secao}>
      <Botao
        variante="terciario"
        tamanho="sm"
        icone={avancados ? ChevronUp : ChevronDown}
        className={estilos.alternarAvancados}
        aria-expanded={avancados}
        aria-controls={`${idFormulario}-avancados`}
        onClick={() => setAvancados(!avancados)}
      >
        Atributos avançados
      </Botao>
      <div id={`${idFormulario}-avancados`} hidden={!avancados}>
        {!permitidos.permitido ? (
          <Nota tom="aviso" icone={TriangleAlert}>
            {permitidos.motivo}
          </Nota>
        ) : null}
        <div className={`${estilos.grupoMarcacoes} ${estilos.tres}`}>
          {atributosDoFormulario.map((atributo) => (
            <CaixaMarcacao
              key={atributo}
              marcada={campos.atributos[atributo]}
              aoMudar={(marcada) => mudar({ atributos: { ...campos.atributos, [atributo]: marcada } })}
              descricao={`${palavraAtributoDoFormulario[atributo]}. ${efeitoDoAtributoDoFormulario[atributo]}`}
              motivoDesabilitada={motivoDoBloqueio(atributo)}
            >
              {rotuloAtributoDoFormulario[atributo]}
            </CaixaMarcacao>
          ))}
        </div>
        {campos.atributos.superusuario && !original?.superusuario && ehSuperusuarioNoContexto(contexto) ? (
          <p className={estilos.erroDoGrupo}>
            <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
            Um superusuário passa por cima de todas as permissões: prefira dar só o que ele precisa.
          </p>
        ) : null}
      </div>
    </fieldset>
  );
}
