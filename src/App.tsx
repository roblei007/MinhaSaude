import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { BotaoTema } from './componentes/BotaoTema'
import { ImportarLocais } from './componentes/ImportarLocais'
import { nomeDoUsuario, sair } from './conta/sessao'
import { falhas, tentar } from './dados/eventos'
import { useDados } from './dados/useDados'
import type { Medicao } from './dominio/tipos'
import { Ajustes } from './telas/Ajustes'
import { Inicio } from './telas/Inicio'
import { LinhaDoTempo } from './telas/LinhaDoTempo'
import { Registrar } from './telas/Registrar'

const ABAS = [
  { id: 'inicio', rotulo: 'Início', icone: '⌂' },
  { id: 'linha', rotulo: 'Linha do tempo', icone: '☰' },
  { id: 'registrar', rotulo: 'Registrar', icone: '+' },
  { id: 'ajustes', rotulo: 'Ajustes', icone: '⚙' },
] as const

export type Aba = (typeof ABAS)[number]['id']

export function App({ usuario }: { usuario: User }) {
  const [aba, setAba] = useState<Aba>('inicio')
  const [emEdicao, setEmEdicao] = useState<Medicao>()
  const { dados, erro, carregar } = useDados()
  const [falha, setFalha] = useState('')
  useEffect(() => falhas.ouvir(setFalha), [])

  function ir(destino: Aba, medicao?: Medicao) {
    setEmEdicao(medicao)
    setAba(destino)
    setFalha('')
    window.scrollTo(0, 0)
  }

  return (
    <>
      <header>
        <div>
          <h1>
            Minha<span>Saúde</span>
          </h1>
          <p>Glicemia e peso na linha do tempo</p>
        </div>
        <div className="conta">
          <span className="suave">{nomeDoUsuario(usuario)}</span>
          <div>
            <BotaoTema />
            <button className="botao-tema" onClick={() => tentar(sair())}>
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className={aba === 'inicio' ? 'largo' : undefined}>
        {falha && (
          <p className="erro" role="alert">
            {falha}
          </p>
        )}
        {erro && (
          <div className="aviso" role="alert">
            <span>Não foi possível carregar seus dados. Verifique sua conexão.</span>
            <button onClick={() => void carregar()}>Tentar de novo</button>
          </div>
        )}
        {dados && <ImportarLocais />}
        {!dados ? (
          !erro && <p className="suave">Carregando…</p>
        ) : aba === 'inicio' ? (
          <Inicio medicoes={dados.medicoes} perfil={dados.perfil} ir={ir} editar={(m) => ir('registrar', m)} />
        ) : aba === 'linha' ? (
          <LinhaDoTempo medicoes={dados.medicoes} perfil={dados.perfil} editar={(m) => ir('registrar', m)} />
        ) : aba === 'registrar' ? (
          <Registrar key={emEdicao?.id ?? 'novo'} medicao={emEdicao} aoSalvar={() => ir('linha')} />
        ) : (
          <Ajustes perfil={dados.perfil} total={dados.medicoes.length} />
        )}
      </main>
      <nav>
        {ABAS.map((a) => (
          <button key={a.id} aria-current={aba === a.id ? 'page' : undefined} onClick={() => ir(a.id)}>
            <span aria-hidden="true">{a.icone}</span>
            {a.rotulo}
          </button>
        ))}
      </nav>
    </>
  )
}
