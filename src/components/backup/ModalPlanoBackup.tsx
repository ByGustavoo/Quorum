import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, OctagonX, Play, Plus } from 'lucide-react';
import { descreverFalha, errosDeCampo } from '@/api/tratamentoErros';
import { Botao, CampoSelecao, CampoTexto, ConteudoAssincrono, Esqueleto, GrupoOpcoes, Interruptor, Modal, Nota } from '@/components/ui';
import type { OpcaoSelecao } from '@/components/ui';
import { useDadosPorChave } from '@/hooks/useDadosAssincronos';
import type { ModoDoPlano } from '@/hooks/backup/usePlanoBackup';
import type { ConexaoSalvaDTO, DadosAgendamentoDTO, ObjetoBackupDTO, UnidadeIntervalo } from '@/types';
import { useBackupLocal } from '@/providers/ProvedorBackupLocal';
import { useConexao } from '@/providers/ProvedorConexao';
import { useNotificacoes } from '@/providers/ProvedorNotificacoes';
import { descreverLocal } from '@/constants/backup/acompanhamentoBackup';
import {
  PROXIMAS_NA_PREVIA,
  TAMANHO_MAXIMO_NOME_BACKUP,
  descricaoTipoBackup,
  errosDaEtapa,
  etapasDoPlano,
  frequenciaDosCampos,
  montarDadosAgendamento,
  montarNovaExecucao,
  nomeSugeridoDoBackup,
  rotuloEtapaDoPlano,
  rotuloTipoBackup,
  tiposBackup,
} from '@/constants/backup/backup';
import type { CampoPlano, CamposPlano, ErrosPlano, EtapaDoPlano, QuandoExecutar } from '@/constants/backup/backup';
import { enderecoConexao } from '@/constants/conexao/conexoesSalvas';
import {
  INTERVALO_MAXIMO,
  descreverFrequencia,
  diasDaSemana,
  proximasOcorrencias,
  rotuloTipoFrequencia,
  rotuloUnidadeIntervalo,
  tiposFrequencia,
} from '@/constants/backup/frequenciaBackup';
import { ajustarSelecaoAoTipo, descreverSelecao } from '@/constants/backup/selecaoObjetosBackup';
import { backupService } from '@/services';
import { formatarDiaSemana, formatarInstante, iniciarComMaiuscula } from '@/utils/formatacao';
import { juntarClasses } from '@/utils/juntarClasses';
import { ArvoreObjetos } from './ArvoreObjetos';
import { ComoFuncionaSegundoPlano } from './ComoFuncionaSegundoPlano';
import { CaminhoDoBackup, EscolhaDestino } from './EscolhaDestino';
import { ModalConexaoSalva } from './ModalConexaoSalva';
import estilos from './ModalPlanoBackup.module.css';

const ID_FORMULARIO = 'formulario-plano-backup';

const tituloDoModo: Record<ModoDoPlano, string> = {
  NOVO: 'Novo backup',
  AGENDAR: 'Novo agendamento',
  EDITAR: 'Editar agendamento',
  DUPLICAR: 'Duplicar agendamento',
};

const opcoesDeUnidade: { valor: UnidadeIntervalo; rotulo: string }[] = (['HORAS', 'DIAS'] as const).map((valor) => ({
  valor,
  rotulo: rotuloUnidadeIntervalo[valor],
}));

const opcoesDoDia: OpcaoSelecao[] = diasDaSemana.map((dia) => ({ valor: String(dia.valor), rotulo: dia.rotulo }));

interface ModalPlanoBackupProps {
  aberto: boolean;
  modo: ModoDoPlano;
  inicial: CamposPlano;
  agendamentoId: string | null;
  aoFechar: () => void;
  aoConcluir: () => void;
}

interface EdicaoDoPlano {
  campos: CamposPlano;
  erros: ErrosPlano;
  mudar: (mudanca: Partial<CamposPlano>) => void;
}

function errosDoPlanoInteiro(campos: CamposPlano): { etapa: EtapaDoPlano; erros: ErrosPlano } | null {
  for (const etapa of etapasDoPlano) {
    const erros = errosDaEtapa(etapa, campos);
    if (Object.keys(erros).length > 0) return { etapa, erros };
  }
  return null;
}

interface OpcoesDoEnvio {
  modo: ModoDoPlano;
  agendamentoId: string | null;
  aoConcluir: () => void;
  aoFechar: () => void;
  aoFalhar: (erro: unknown) => void;
}

function useEnvioDoPlano({ modo, agendamentoId, aoConcluir, aoFechar, aoFalhar }: OpcoesDoEnvio) {
  const notificacoes = useNotificacoes();
  const { iniciar } = useBackupLocal();
  const [enviando, setEnviando] = useState(false);

  const salvarAgendamento = async (dados: DadosAgendamentoDTO) => {
    if (modo === 'EDITAR' && agendamentoId) {
      await backupService.editarAgendamento(agendamentoId, dados);
      notificacoes.sucesso(`Agendamento salvo: ${dados.nome}!`, descreverFrequencia(dados.frequencia));
    } else {
      await backupService.criarAgendamento(dados);
      notificacoes.sucesso(`Agendamento criado: ${dados.nome}!`, descreverFrequencia(dados.frequencia));
    }
  };

  const enviar = async (campos: CamposPlano) => {
    const agendamento = campos.quando === 'AGORA' ? null : montarDadosAgendamento(campos);
    if (campos.quando !== 'AGORA' && !agendamento) return;
    setEnviando(true);
    try {
      if (agendamento) await salvarAgendamento(agendamento);
      else await iniciar(montarNovaExecucao(campos));
      aoConcluir();
      aoFechar();
    } catch (erro) {
      aoFalhar(erro);
    } finally {
      setEnviando(false);
    }
  };

  return { enviando, enviar };
}

export function ModalPlanoBackup({ aberto, modo, inicial, agendamentoId, aoFechar, aoConcluir }: ModalPlanoBackupProps) {
  const { salvas, guardarSalva } = useConexao();
  const notificacoes = useNotificacoes();
  const [campos, setCampos] = useState<CamposPlano>(inicial);
  const [etapa, setEtapa] = useState<EtapaDoPlano>('ORIGEM');
  const [erros, setErros] = useState<ErrosPlano>({});
  const [falha, setFalha] = useState<string | null>(null);
  const [conexaoNova, setConexaoNova] = useState<{ vez: number; aberta: boolean }>({ vez: 0, aberta: false });
  const [tentativa, setTentativa] = useState(0);
  const corpo = useRef<HTMLDivElement>(null);
  const { enviando, enviar: enviarPlano } = useEnvioDoPlano({
    modo,
    agendamentoId,
    aoConcluir,
    aoFechar,
    aoFalhar: (erro) => {
      setErros(errosDeCampo<CampoPlano>(erro));
      setFalha(descreverFalha(erro));
    },
  });

  const conexao = salvas.find((salva) => salva.id === campos.conexaoId) ?? null;
  const indice = etapasDoPlano.indexOf(etapa);
  const ultimaEtapa = indice === etapasDoPlano.length - 1;
  const objetos = useDadosPorChave(campos.conexaoId ?? '', (id, signal) =>
    id ? backupService.listarObjetos(id, signal) : Promise.resolve({ conexaoId: '', banco: '', objetos: [] }),
  );

  useEffect(() => {
    corpo.current?.parentElement?.scrollTo({ top: 0 });
  }, [etapa]);

  useEffect(() => {
    if (tentativa > 0) corpo.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [tentativa]);

  const mudar = (mudanca: Partial<CamposPlano>) => {
    setCampos((atuais) => ({ ...atuais, ...mudanca }));
    setFalha(null);
    const tocados = Object.keys(mudanca) as CampoPlano[];
    setErros((atuais) => {
      const proximos = { ...atuais };
      for (const campo of tocados) delete proximos[campo];
      return proximos;
    });
  };
  const edicao: EdicaoDoPlano = { campos, erros, mudar };

  const irPara = (destino: EtapaDoPlano) => {
    setErros({});
    setEtapa(destino);
  };

  const mostrarErros = (destino: EtapaDoPlano, encontrados: ErrosPlano) => {
    setEtapa(destino);
    setErros(encontrados);
    setTentativa((atual) => atual + 1);
  };

  const avancar = () => {
    const encontrados = errosDaEtapa(etapa, campos);
    if (Object.keys(encontrados).length > 0) {
      mostrarErros(etapa, encontrados);
      return;
    }
    setErros({});
    const proxima = etapasDoPlano[indice + 1];
    if (proxima) setEtapa(proxima);
  };

  const enviar = () => {
    if (enviando) return;
    const pendencia = errosDoPlanoInteiro(campos);
    if (pendencia) {
      mostrarErros(pendencia.etapa, pendencia.erros);
      return;
    }
    void enviarPlano(campos);
  };

  const fechar = () => {
    if (!enviando) aoFechar();
  };

  const guardarConexaoNova = (salva: ConexaoSalvaDTO) => {
    guardarSalva(salva);
    mudar({ conexaoId: salva.id, selecao: { modo: 'BANCO_INTEIRO' } });
    setConexaoNova((atual) => ({ ...atual, aberta: false }));
    notificacoes.sucesso(`Conexão salva: ${salva.nome}!`);
  };

  return (
    <>
      <Modal
        aberto={aberto}
        aoFechar={fechar}
        titulo={tituloDoModo[modo]}
        descricao={`Etapa ${indice + 1} de ${etapasDoPlano.length}: ${rotuloEtapaDoPlano[etapa].toLowerCase()}`}
        tamanho="lg"
        rodape={
          <RodapeDoPlano
            indice={indice}
            ultimaEtapa={ultimaEtapa}
            enviando={enviando}
            textoDoBotao={textoDoEnvio(campos, modo)}
            executaAgora={campos.quando === 'AGORA'}
            aoVoltar={() => irPara(etapasDoPlano[indice - 1] ?? 'ORIGEM')}
            aoCancelar={fechar}
          />
        }
      >
        <form
          id={ID_FORMULARIO}
          noValidate
          className={estilos.formulario}
          onSubmit={(evento) => {
            evento.preventDefault();
            if (ultimaEtapa) enviar();
            else avancar();
          }}
        >
          <div ref={corpo} className={estilos.corpo}>
            <PassosDoPlano etapa={etapa} indice={indice} aoIrPara={irPara} />

            {falha ? (
              <Nota tom="erro" icone={OctagonX} titulo="Não deu certo." role="alert">
                {falha}
              </Nota>
            ) : null}

            {etapa === 'ORIGEM' ? (
              <EtapaOrigem
                edicao={edicao}
                conexao={conexao}
                salvas={salvas}
                objetos={objetos.dados?.objetos ?? []}
                aoCriarConexao={() => setConexaoNova((atual) => ({ vez: atual.vez + 1, aberta: true }))}
              />
            ) : null}

            {etapa === 'OBJETOS' ? (
              <ConteudoAssincrono
                resultado={objetos}
                revelar={false}
                tituloErro="Não foi possível ler os objetos do banco"
                esqueleto={
                  <div className={estilos.esperaDaArvore} role="status" aria-label="Carregando os objetos do banco…">
                    <Esqueleto largura={240} altura={38} raio="var(--raio-md)" />
                    <Esqueleto largura="60%" />
                    <Esqueleto altura={64} raio="var(--raio-md)" />
                  </div>
                }
              >
                {(lista) => (
                  <ArvoreObjetos objetos={lista.objetos} tipo={campos.tipo} selecao={campos.selecao} erro={erros.selecao} aoMudar={(selecao) => mudar({ selecao })} />
                )}
              </ConteudoAssincrono>
            ) : null}

            {etapa === 'DESTINO' ? (
              <div className={estilos.secao}>
                <EscolhaDestino />
                <CaminhoDoBackup />
              </div>
            ) : null}

            {etapa === 'QUANDO' ? <EtapaQuando edicao={edicao} conexao={conexao} soAgendamento={modo !== 'NOVO'} /> : null}
          </div>
        </form>
      </Modal>

      {conexaoNova.vez > 0 ? (
        <ModalConexaoSalva
          key={conexaoNova.vez}
          conexao={null}
          aberto={conexaoNova.aberta}
          aoFechar={() => setConexaoNova((atual) => ({ ...atual, aberta: false }))}
          aoSalvar={guardarConexaoNova}
        />
      ) : null}
    </>
  );
}

function textoDoEnvio(campos: CamposPlano, modo: ModoDoPlano): string {
  if (campos.quando === 'AGORA') return 'Executar backup';
  return modo === 'EDITAR' ? 'Salvar agendamento' : 'Criar agendamento';
}

interface RodapeDoPlanoProps {
  indice: number;
  ultimaEtapa: boolean;
  enviando: boolean;
  textoDoBotao: string;
  executaAgora: boolean;
  aoVoltar: () => void;
  aoCancelar: () => void;
}

function RodapeDoPlano({ indice, ultimaEtapa, enviando, textoDoBotao, executaAgora, aoVoltar, aoCancelar }: RodapeDoPlanoProps) {
  return (
    <>
      {indice > 0 ? (
        <Botao variante="terciario" icone={ArrowLeft} className={estilos.voltar} disabled={enviando} onClick={aoVoltar}>
          Voltar
        </Botao>
      ) : (
        <Botao variante="terciario" className={estilos.voltar} onClick={aoCancelar}>
          Cancelar
        </Botao>
      )}
      {ultimaEtapa ? (
        <Botao type="submit" form={ID_FORMULARIO} icone={executaAgora ? Play : Check} carregando={enviando}>
          {textoDoBotao}
        </Botao>
      ) : (
        <Botao type="submit" form={ID_FORMULARIO} iconeDireita={ArrowRight}>
          Continuar
        </Botao>
      )}
    </>
  );
}

interface PassosDoPlanoProps {
  etapa: EtapaDoPlano;
  indice: number;
  aoIrPara: (etapa: EtapaDoPlano) => void;
}

function PassosDoPlano({ etapa, indice, aoIrPara }: PassosDoPlanoProps) {
  return (
    <ol className={estilos.etapas}>
      {etapasDoPlano.map((item, posicao) => {
        const feita = posicao < indice;
        return (
          <li
            key={item}
            className={juntarClasses(estilos.etapa, item === etapa && estilos.etapaAtual, feita && estilos.etapaFeita)}
            aria-current={item === etapa ? 'step' : undefined}
          >
            <button type="button" className={estilos.botaoEtapa} disabled={!feita} onClick={() => aoIrPara(item)}>
              <span className={`${estilos.numeroEtapa} numeros`} aria-hidden="true">
                {feita ? <Check size={12} strokeWidth={3} /> : posicao + 1}
              </span>
              <span className={estilos.rotuloEtapa}>{rotuloEtapaDoPlano[item]}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

interface EtapaOrigemProps {
  edicao: EdicaoDoPlano;
  conexao: ConexaoSalvaDTO | null;
  salvas: ConexaoSalvaDTO[];
  objetos: ObjetoBackupDTO[];
  aoCriarConexao: () => void;
}

function EtapaOrigem({ edicao, conexao, salvas, objetos, aoCriarConexao }: EtapaOrigemProps) {
  const { campos, erros, mudar } = edicao;
  const opcoesDeConexao = useMemo(
    (): OpcaoSelecao[] => salvas.map((salva) => ({ valor: salva.id, rotulo: salva.nome, descricao: enderecoConexao(salva) })),
    [salvas],
  );

  return (
    <div className={estilos.secao}>
      <div className={estilos.linhaConexao}>
        <CampoSelecao
          rotulo="Conexão PostgreSQL"
          obrigatorio
          className={estilos.campoConexao}
          opcoes={opcoesDeConexao}
          valor={campos.conexaoId}
          aoMudar={(conexaoId) => mudar({ conexaoId, selecao: { modo: 'BANCO_INTEIRO' } })}
          textoVazio="Escolha uma conexão"
          erro={erros.conexaoId}
        />
        <Botao variante="secundario" icone={Plus} className={estilos.novaConexao} onClick={aoCriarConexao}>
          Nova conexão
        </Botao>
      </div>
      <CampoTexto
        rotulo="Banco de dados"
        value={conexao?.banco ?? ''}
        placeholder="Vem da conexão escolhida"
        dica="Cada conexão aponta para um banco. Para outro banco, use outra conexão."
        readOnly
        disabled
      />
      <fieldset className={estilos.tipos}>
        <legend className={estilos.legenda}>Tipo de backup</legend>
        {tiposBackup.map((tipo) => (
          <label key={tipo} className={juntarClasses(estilos.tipo, campos.tipo === tipo && estilos.tipoEscolhido)}>
            <input
              type="radio"
              name="tipo-backup"
              className={`${estilos.radio} opcao-radio`}
              checked={campos.tipo === tipo}
              onChange={() => mudar({ tipo, selecao: ajustarSelecaoAoTipo(campos.selecao, objetos, tipo) })}
            />
            <span className={estilos.textosDoTipo}>
              <span className={estilos.nomeDoTipo}>{rotuloTipoBackup[tipo]}</span>
              <span className={estilos.descricaoDoTipo}>{descricaoTipoBackup[tipo]}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}

interface EtapaQuandoProps {
  edicao: EdicaoDoPlano;
  conexao: ConexaoSalvaDTO | null;
  soAgendamento: boolean;
}

function EtapaQuando({ edicao, conexao, soAgendamento }: EtapaQuandoProps) {
  const { campos, erros, mudar } = edicao;
  const { localDoDestino } = useBackupLocal();
  const agora = campos.quando === 'AGORA';
  const opcoesDoQuando: { valor: QuandoExecutar; rotulo: string }[] = [
    ...(soAgendamento ? [] : [{ valor: 'AGORA' as const, rotulo: 'Agora' }]),
    ...tiposFrequencia.map((valor) => ({ valor, rotulo: rotuloTipoFrequencia[valor] })),
  ];

  return (
    <div className={estilos.secao}>
      <div className={estilos.grupoComRotulo}>
        <span className={estilos.legenda}>Quando executar</span>
        <GrupoOpcoes rotulo="Quando executar" opcoes={opcoesDoQuando} valor={campos.quando} aoMudar={(quando) => mudar({ quando })} className={estilos.quebravel} />
      </div>

      <CampoTexto
        rotulo={agora ? 'Nome do backup (opcional)' : 'Nome do agendamento'}
        value={campos.nome}
        erro={erros.nome}
        placeholder={conexao ? nomeSugeridoDoBackup(conexao.banco, campos.tipo) : ''}
        maxLength={TAMANHO_MAXIMO_NOME_BACKUP + 1}
        autoComplete="off"
        aria-required={agora ? undefined : 'true'}
        onChange={(evento) => mudar({ nome: evento.target.value })}
      />

      {agora ? null : (
        <>
          <CamposDaFrequencia edicao={edicao} />
          <PreviaDasExecucoes campos={campos} />
          <Nota>
            É um lembrete: na hora prevista, com o Quorum aberto, você recebe um aviso e confirma o início. Com o site fechado, nada roda, e o agendamento aparece como atrasado até você fazer o backup.
          </Nota>
          <Interruptor ligado={campos.ativo} aoMudar={(ativo) => mudar({ ativo })}>
            {campos.ativo ? 'Agendamento ativo' : 'Agendamento inativo: fica salvo sem avisar'}
          </Interruptor>
        </>
      )}

      <dl className={estilos.revisao}>
        <ItemDaRevisao rotulo="Conexão" valor={conexao?.nome ?? 'Nenhuma'} />
        <ItemDaRevisao rotulo="Banco" valor={conexao?.banco ?? 'Nenhum'} codigo />
        <ItemDaRevisao rotulo="Tipo" valor={rotuloTipoBackup[campos.tipo]} />
        <ItemDaRevisao rotulo="Objetos" valor={descreverSelecao(campos.selecao)} />
        <ItemDaRevisao rotulo="Destino" valor={descreverLocal(localDoDestino)} />
      </dl>

      {agora ? <ComoFuncionaSegundoPlano /> : null}
    </div>
  );
}

function CamposDaFrequencia({ edicao }: { edicao: EdicaoDoPlano }) {
  const { campos, erros, mudar } = edicao;
  return (
    <div className={estilos.linhaFrequencia}>
      {campos.quando === 'SEMANAL' ? (
        <CampoSelecao rotulo="Dia da semana" opcoes={opcoesDoDia} valor={String(campos.diaDaSemana)} aoMudar={(dia) => mudar({ diaDaSemana: Number(dia ?? 0) })} />
      ) : null}
      {campos.quando === 'MENSAL' ? (
        <CampoTexto
          rotulo="Dia do mês"
          value={campos.diaDoMes}
          erro={erros.diaDoMes}
          dica={erros.diaDoMes ? undefined : 'Nos meses mais curtos, roda no último dia.'}
          inputMode="numeric"
          maxLength={2}
          autoComplete="off"
          onChange={(evento) => mudar({ diaDoMes: evento.target.value })}
        />
      ) : null}
      {campos.quando === 'PERSONALIZADA' ? (
        <>
          <CampoTexto
            rotulo="A cada"
            value={campos.intervalo}
            erro={erros.intervalo}
            dica={erros.intervalo ? undefined : `De 1 a ${INTERVALO_MAXIMO[campos.unidade]}.`}
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            onChange={(evento) => mudar({ intervalo: evento.target.value })}
          />
          <div className={estilos.grupoComRotulo}>
            <span className={estilos.legenda}>Unidade</span>
            <GrupoOpcoes rotulo="Unidade do intervalo" opcoes={opcoesDeUnidade} valor={campos.unidade} aoMudar={(unidade) => mudar({ unidade })} />
          </div>
        </>
      ) : null}
      <CampoTexto
        type="time"
        rotulo={campos.quando === 'PERSONALIZADA' && campos.unidade === 'HORAS' ? 'A partir das' : 'Horário'}
        value={campos.horario}
        erro={erros.horario}
        dica={erros.horario ? undefined : 'Horário deste computador.'}
        onChange={(evento) => mudar({ horario: evento.target.value })}
      />
    </div>
  );
}

function ItemDaRevisao({ rotulo, valor, codigo = false }: { rotulo: string; valor: string; codigo?: boolean }) {
  return (
    <div className={estilos.itemRevisao}>
      <dt>{rotulo}</dt>
      <dd className={codigo ? 'codigo' : undefined}>{valor}</dd>
    </div>
  );
}

function PreviaDasExecucoes({ campos }: { campos: CamposPlano }) {
  const frequencia = frequenciaDosCampos(campos);
  if (!frequencia) return null;
  const agora = new Date();
  const proximas = proximasOcorrencias(frequencia, agora, agora, PROXIMAS_NA_PREVIA);
  return (
    <div className={estilos.previa}>
      <p className={estilos.tituloPrevia}>{descreverFrequencia(frequencia)}. Os próximos lembretes:</p>
      <ul className={estilos.listaPrevia} aria-live="polite">
        {proximas.map((instante) => (
          <li key={instante.toISOString()} className={estilos.itemPrevia}>
            <span className={estilos.diaPrevia}>{iniciarComMaiuscula(formatarDiaSemana(instante.toISOString()))}</span>
            <span className="numeros">{formatarInstante(instante.toISOString())}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
