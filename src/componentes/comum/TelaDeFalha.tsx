import { RotateCw } from 'lucide-react';
import { Botao } from '@/componentes/ui';
import { NOME_APLICACAO } from '@/configuracoes/aplicacao';
import { useTituloDocumento } from '@/ganchos/useTituloDocumento';
import type { FalhaDeTela } from '@/regras/falhaDeTela';
import { interpretarFalhaDeTela } from '@/regras/falhaDeTela';
import { recarregarPagina } from './LimiteDeErro';
import { ConteudoDaMarcaDeErro, MolduraDeErro, classeDaMarcaDeErro } from './MolduraDeErro';
import { TerminalPsql } from './TerminalPsql';
import type { LinhaDoTerminal } from './TerminalPsql';

const ESPERA_DO_ERRO_MS = 520;
const ESPERA_DO_DETALHE_MS = 380;
const ESPERA_DA_DICA_MS = 420;

function linhasDaFalha(falha: FalhaDeTela): LinhaDoTerminal[] {
  const carregamento = falha.motivo === 'CARREGAMENTO';
  return [
    {
      tipo: 'COMANDO',
      prompt: 'quorum=>',
      trechos: [{ texto: '\\c', tipo: 'palavra' }, { texto: ' quorum' }],
    },
    ...(carregamento
      ? ([
          {
            tipo: 'SAIDA',
            espera: ESPERA_DO_ERRO_MS,
            espacoAntes: true,
            comRotulo: true,
            trechos: [{ texto: 'ERRO:', tipo: 'erro' }, { texto: falha.linhaDoErro }],
          },
          {
            tipo: 'SAIDA',
            espera: ESPERA_DO_DETALHE_MS,
            comRotulo: true,
            trechos: [
              { texto: 'DETALHE:', tipo: 'apagado' },
              { texto: 'Saiu uma versão nova ou a rede caiu por um instante!' },
            ],
          },
        ] satisfies LinhaDoTerminal[])
      : ([
          {
            tipo: 'SAIDA',
            espera: ESPERA_DO_ERRO_MS,
            espacoAntes: true,
            comRotulo: true,
            trechos: [
              { texto: 'FATAL:', tipo: 'erro' },
              { texto: `${falha.linhaDoErro} A conexão com o ${NOME_APLICACAO} foi perdida! Tentando reiniciar: ` },
              { texto: 'falhou', tipo: 'forte' },
              { texto: '!' },
            ],
          },
        ] satisfies LinhaDoTerminal[])),
    {
      tipo: 'SAIDA',
      espera: ESPERA_DA_DICA_MS,
      espacoAntes: true,
      comRotulo: true,
      trechos: [{ texto: 'DICA:', tipo: 'aviso' }, { texto: 'Recarregue a página para tentar de novo!' }],
    },
  ];
}

export function TelaDeFalha({ erro }: { erro: unknown }) {
  const falha = interpretarFalhaDeTela(erro, 'APLICACAO');
  useTituloDocumento(falha.tituloDaAba);
  const carregamento = falha.motivo === 'CARREGAMENTO';

  return (
    <MolduraDeErro
      alerta
      marca={
        <a href="/" className={classeDaMarcaDeErro} aria-label={`${NOME_APLICACAO}, ir para o início`}>
          <ConteudoDaMarcaDeErro />
        </a>
      }
      terminal={
        <TerminalPsql
          linhas={linhasDaFalha(falha)}
          codigo={carregamento ? 'ERRO' : 'FATAL'}
          tom="erro"
          prompt={carregamento ? 'quorum=>' : 'quorum!>'}
        />
      }
      tom="erro"
      sobretitulo={carregamento ? 'Falha de carregamento' : 'Erro inesperado'}
      titulo={`${falha.titulo}!`}
      descricao={`${falha.descricao} Nada foi alterado no seu banco.`}
      acoes={
        <Botao icone={RotateCw} onClick={recarregarPagina}>
          Recarregar a página
        </Botao>
      }
    />
  );
}
