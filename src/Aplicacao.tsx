import { BrowserRouter } from 'react-router-dom';
import { LimiteDeErro } from '@/components/erro/LimiteDeErro';
import { TelaDeFalha } from '@/components/erro/TelaDeFalha';
import { ProvedoresAplicacao } from '@/providers/ProvedoresAplicacao';
import { RotasAplicacao } from '@/routes/RotasAplicacao';

export default function Aplicacao() {
  return (
    <LimiteDeErro alternativa={(erro) => <TelaDeFalha erro={erro} />}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ProvedoresAplicacao>
          <RotasAplicacao />
        </ProvedoresAplicacao>
      </BrowserRouter>
    </LimiteDeErro>
  );
}
