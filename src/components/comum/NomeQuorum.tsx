import { NOME_APLICACAO } from '@/constants/aplicacao';
import { juntarClasses } from '@/utils/juntarClasses';
import estilos from './NomeQuorum.module.css';

interface NomeQuorumProps {
  className?: string;
}

export function NomeQuorum({ className }: NomeQuorumProps) {
  return <span className={juntarClasses(estilos.nome, className)}>{NOME_APLICACAO}</span>;
}
