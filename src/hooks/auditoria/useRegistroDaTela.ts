import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAutenticacao } from '@/providers/ProvedorAutenticacao';
import { telaDoCaminho } from '@/constants/administracao/permissoesConta';
import { auditoriaService } from '@/services';

export function useRegistroDaTela(registrar: boolean): void {
  const { pathname } = useLocation();
  const { atualizarUsuario } = useAutenticacao();
  const ultimo = useRef<string | null>(null);

  useEffect(() => {
    if (!registrar || ultimo.current === pathname || !telaDoCaminho(pathname)) return;
    ultimo.current = pathname;
    void atualizarUsuario();
    auditoriaService.registrarAcesso(pathname).catch(() => undefined);
  }, [pathname, registrar, atualizarUsuario]);
}
