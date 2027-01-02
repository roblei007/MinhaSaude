import { useState } from 'react'
import { Selo } from '../componentes/Selo'
import { tentar } from '../dados/eventos'
import { excluirMedicao } from '../dados/repositorio'
import { filtrar, formatarData, formatarValor } from '../dominio/calculos'
import { LISTA_TIPOS, TIPOS, type Medicao, type Perfil, type Tipo } from '../dominio/tipos'

interface Props {
  medicoes: Medicao[]
  perfil: Perfil
  editar: (medicao: Medicao) => void
}

export function LinhaDoTempo({ medicoes, perfil, editar }: Props) {
  const [tipo, setTipo] = useState<Tipo | 'todos'>('todos')
  const [dias, setDias] = useState(0)
  const [excluindo, setExcluindo] = useState<number>()
  const lista = filtrar(medicoes, tipo, dias || undefined)

  return (
    <>
      <div className="filtros">
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as Tipo | 'todos')}>
            <option value="todos">Todos</option>
            {LISTA_TIPOS.map((t) => (
              <option key={t} value={t}>
                {TIPOS[t].rotulo}
              </option>
            ))}
          </select>
        </label>
        <label>
          Período
          <select value={dias} onChange={(e) => setDias(Number(e.target.value))}>
            <option value={0}>Tudo</option>
            <option value={30}>30 dias</option>
            <option value={90}>90 dias</option>
            <option value={365}>1 ano</option>
          </select>
        </label>
      </div>

      {lista.length === 0 && <p className="suave">Nenhum registro neste filtro.</p>}

      <ol className="linha">
        {lista.map((m) => (
          <li key={m.id} className="cartao">
            <time dateTime={m.dataHora}>
              {formatarData(m.dataHora)} às {m.dataHora.slice(11)}
            </time>
            <strong>{TIPOS[m.tipo].rotulo}</strong>
            <span className="valor">
              {formatarValor(m.valor, m.tipo)} {m.unidade}
            </span>
            <Selo valor={m.valor} faixa={perfil.faixas[m.tipo]} />
            {m.laboratorio && <span className="suave">{m.laboratorio}</span>}
            {m.observacao && <span className="suave">{m.observacao}</span>}
            <div className="acoes">
              {excluindo === m.id ? (
                <>
                  <span>Excluir este registro?</span>
                  <button className="perigo" onClick={() => tentar(excluirMedicao(m.id!))}>
                    Sim, excluir
                  </button>
                  <button onClick={() => setExcluindo(undefined)}>Cancelar</button>
                </>
              ) : (
                <>
                  <button onClick={() => editar(m)}>Editar</button>
                  <button onClick={() => setExcluindo(m.id)}>Excluir</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}
