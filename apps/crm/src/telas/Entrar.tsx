import { Botao, Campo } from '@adriana/ui';
import { api, useAcao } from '../api';

export function Entrar({ aoEntrar }: { aoEntrar: () => Promise<void> }) {
  const [ocupado, executar] = useAcao();
  return (
    <main className="entrar">
      <form onSubmit={(e) => {
        e.preventDefault();
        const dados = Object.fromEntries(new FormData(e.currentTarget));
        void executar(async () => {
          await api('POST', '/auth/login', dados);
          await aoEntrar();
        });
      }}>
        <p className="marca"><span>Adriana</span> Belocorp</p>
        <h1>Entre na sua área</h1>
        <Campo rotulo="Usuário"><input className="ui-entrada" name="usuario" required maxLength={60} autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} /></Campo>
        <Campo rotulo="Senha"><input className="ui-entrada" name="senha" type="password" required autoComplete="current-password" /></Campo>
        <Botao type="submit" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</Botao>
      </form>
    </main>
  );
}
