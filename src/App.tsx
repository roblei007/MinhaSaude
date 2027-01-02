import type { User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { BannerTela } from './componentes/BannerTela'
import { BotaoTema } from './componentes/BotaoTema'
import { Icone } from './componentes/Icone'
import { ImportarLocais } from './componentes/ImportarLocais'
import { PainelCorpo, PainelSemana } from './componentes/Paineis'
import { Saudacao } from './componentes/Saudacao'
import { nomeDoUsuario, sair } from './conta/sessao'
import { falhas, tentar } from './dados/eventos'
import { useDados } from './dados/useDados'
import type { Medicao } from './dominio/tipos'
import { Ajustes } from './telas/Ajustes'
import { Inicio } from './telas/Inicio'
import { LinhaDoTempo } from './telas/LinhaDoTempo'
import { Registrar } from './telas/Registrar'

const ABAS = [
  { id: 'inicio', rotulo: 'Início', icone: 'inicio' },
  { id: 'linha', rotulo: 'Linha do tempo', icone: 'linha' },
  { id: 'registrar', rotulo: 'Registrar', icone: 'mais' },
  { id: 'ajustes', rotulo: 'Ajustes', icone: 'ajustes' },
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
      <div className="corpo">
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
          {dados && aba === 'inicio' && <Saudacao nome={nomeDoUsuario(usuario)} medicoes={dados.medicoes} />}
          {dados && aba !== 'inicio' && <BannerTela tela={aba} />}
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
        {dados && (
          <>
            <PainelCorpo medicoes={dados.medicoes} perfil={dados.perfil} />
            <PainelSemana medicoes={dados.medicoes} perfil={dados.perfil} />
          </>
        )}
      </div>
      <nav>
        {ABAS.map((a) => (
          <button key={a.id} aria-current={aba === a.id ? 'page' : undefined} onClick={() => ir(a.id)}>
            <Icone nome={a.icone} />
            {a.rotulo}
          </button>
        ))}
      </nav>
    </>
  )
}
