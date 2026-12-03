import { NOME_APLICACAO } from '@/configuracoes/aplicacao';
import { juntarClasses } from '@/utilitarios/juntarClasses';
import estilos from './NomeQuorum.module.css';

interface NomeQuorumProps {
  className?: string;
}

export function NomeQuorum({ className }: NomeQuorumProps) {
  return <span className={juntarClasses(estilos.nome, className)}>{NOME_APLICACAO}</span>;
}
