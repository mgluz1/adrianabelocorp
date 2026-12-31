import { Botao, Campo } from '@adriana/ui';
import { api, useAcao } from '../api';

export function Entrar({ primeira, aoEntrar }: { primeira: boolean; aoEntrar: () => Promise<void> }) {
  const [ocupado, executar] = useAcao();
  return (
    <main className="entrar">
      <form onSubmit={(e) => {
        e.preventDefault();
        const dados = Object.fromEntries(new FormData(e.currentTarget));
        void executar(async () => {
          await api('POST', primeira ? '/auth/setup' : '/auth/login', dados);
          await aoEntrar();
        });
      }}>
        <p className="marca"><span>Adriana</span> Belocorp</p>
        <h1>{primeira ? 'Crie a sua conta' : 'Entre na sua área'}</h1>
        {primeira && <p className="ui-dica">Só acontece uma vez. O código de instalação está com quem configurou o sistema.</p>}
        {primeira && <Campo rotulo="Código de instalação"><input className="ui-entrada" name="codigo" type="password" required autoComplete="off" /></Campo>}
        {primeira && <Campo rotulo="Seu nome"><input className="ui-entrada" name="nome" required minLength={2} autoComplete="name" /></Campo>}
        <Campo rotulo="E-mail"><input className="ui-entrada" name="email" type="email" required autoComplete="username" /></Campo>
        <Campo rotulo="Senha" dica={primeira ? 'Pelo menos 10 caracteres, com letra e número.' : undefined}>
          <input className="ui-entrada" name="senha" type="password" required minLength={primeira ? 10 : undefined} autoComplete={primeira ? 'new-password' : 'current-password'} />
        </Campo>
        <Botao type="submit" disabled={ocupado}>{ocupado ? 'Entrando…' : primeira ? 'Criar conta' : 'Entrar'}</Botao>
      </form>
    </main>
  );
}
