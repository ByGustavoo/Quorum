import { useLayoutEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { EsqueletoAplicacao } from '@/components/comum/EsqueletoAplicacao';
import { useConexao } from '@/providers/ProvedorConexao';
import { avisarDestinoMontado } from '@/utils/travessia';

export function RotaProtegida() {
  const { situacao } = useConexao();

  useLayoutEffect(avisarDestinoMontado, []);

  if (situacao === 'VERIFICANDO') return <EsqueletoAplicacao rotulo="Verificando a conexão…" />;
  return <Outlet />;
}
