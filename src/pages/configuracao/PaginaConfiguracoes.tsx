import { SecaoAparencia } from '@/components/configuracao/SecaoAparencia';
import { SecaoConexao } from '@/components/configuracao/SecaoConexao';
import { SecaoConexoesSalvas } from '@/components/configuracao/SecaoConexoesSalvas';
import { SecaoTelas } from '@/components/configuracao/SecaoTelas';
import { SecaoVersoes } from '@/components/configuracao/SecaoVersoes';
import { CabecalhoPagina } from '@/components/layout/CabecalhoPagina';
import { useTituloDocumento } from '@/hooks/useTituloDocumento';
import estilos from './PaginaConfiguracoes.module.css';

export default function PaginaConfiguracoes() {
  useTituloDocumento('Configurações');

  return (
    <div className={estilos.pagina}>
      <CabecalhoPagina
        titulo="Configurações"
        descricao="Ajuste a aparência, gerencie as conexões com os seus bancos e escolha quais telas aparecem no menu."
      />

      <div className={estilos.secoes}>
        <div className={estilos.topo}>
          <SecaoAparencia id="secao-aparencia" idTitulo="titulo-secao-aparencia" />
          <SecaoVersoes id="secao-versoes" idTitulo="titulo-secao-versoes" />
        </div>
        <div className={estilos.conexoes}>
          <SecaoConexao />
          <SecaoConexoesSalvas />
        </div>
        <SecaoTelas id="secao-telas" idTitulo="titulo-secao-telas" />
      </div>
    </div>
  );
}
