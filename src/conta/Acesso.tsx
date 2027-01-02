import { App } from '../App'
import { Login, NovaSenha } from './Login'
import { useSessao } from './sessao'

export function Acesso() {
  const { session, recuperando } = useSessao()
  // A chave descarta o estado da tela quando troca o usuário.
  if (session && !recuperando) return <App key={session.user.id} usuario={session.user} />

  return (
    <>
      <header>
        <div>
          <h1>
            Minha<span>Saúde</span>
          </h1>
          <p>Glicemia e peso na linha do tempo</p>
        </div>
      </header>
      <main className="acesso">{session === undefined ? <p className="suave">Carregando…</p> : session ? <NovaSenha /> : <Login />}</main>
    </>
  )
}
