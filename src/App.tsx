import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { BotaoTema } from './componentes/BotaoTema'
import { banco } from './dados/banco'
import { PERFIL_VAZIO, type Medicao } from './dominio/tipos'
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

export function App() {
  const [aba, setAba] = useState<Aba>('inicio')
  const [emEdicao, setEmEdicao] = useState<Medicao>()
  const medicoes = useLiveQuery(() => banco.medicoes.toArray())
  const perfil = useLiveQuery(async () => (await banco.perfil.get(1)) ?? PERFIL_VAZIO)

  function ir(destino: Aba, medicao?: Medicao) {
    setEmEdicao(medicao)
    setAba(destino)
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
        <BotaoTema />
      </header>
      <main className={aba === 'inicio' ? 'largo' : undefined}>
        {!medicoes || !perfil ? (
          <p className="suave">Carregando…</p>
        ) : aba === 'inicio' ? (
          <Inicio medicoes={medicoes} perfil={perfil} ir={ir} editar={(m) => ir('registrar', m)} />
        ) : aba === 'linha' ? (
          <LinhaDoTempo medicoes={medicoes} perfil={perfil} editar={(m) => ir('registrar', m)} />
        ) : aba === 'registrar' ? (
          <Registrar key={emEdicao?.id ?? 'novo'} medicao={emEdicao} aoSalvar={() => ir('linha')} />
        ) : (
          <Ajustes perfil={perfil} total={medicoes.length} />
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
