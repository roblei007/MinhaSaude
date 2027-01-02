import { Icone } from '../componentes/Icone'
import { useState, type FormEvent } from 'react'
import { atualizarMedicao, inserirMedicoes } from '../dados/repositorio'
import { lerNumero, paraTextoLocal } from '../dominio/calculos'
import { LISTA_TIPOS, TIPOS, type Medicao, type Tipo } from '../dominio/tipos'

export function Registrar({ medicao, aoSalvar }: { medicao?: Medicao; aoSalvar?: () => void }) {
  const [tipo, setTipo] = useState<Tipo>(medicao?.tipo ?? 'glicemia_jejum')
  const [dataHora, setDataHora] = useState(medicao?.dataHora ?? paraTextoLocal(new Date()))
  const [valor, setValor] = useState(medicao ? String(medicao.valor).replace('.', ',') : '')
  const [laboratorio, setLaboratorio] = useState(medicao?.laboratorio ?? '')
  const [observacao, setObservacao] = useState(medicao?.observacao ?? '')
  const [erro, setErro] = useState('')
  const [salvo, setSalvo] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const info = TIPOS[tipo]

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    setSalvo(false)
    const numero = lerNumero(valor)
    if (numero === undefined || numero < info.min || numero > info.max) {
      setErro(`Informe um valor entre ${info.min} e ${info.max} ${info.unidade}.`)
      return
    }
    if (!dataHora) {
      setErro('Informe a data.')
      return
    }
    const registro: Medicao = {
      tipo,
      dataHora,
      valor: numero,
      unidade: info.unidade,
      origem: medicao?.origem ?? 'manual',
      laboratorio: info.exame ? laboratorio.trim() || undefined : undefined,
      observacao: observacao.trim() || undefined,
    }
    try {
      setEnviando(true)
      if (medicao?.id === undefined) await inserirMedicoes([registro])
      else await atualizarMedicao(medicao.id, { ...registro, exemplo: medicao.exemplo })
      if (aoSalvar) return aoSalvar()
      setValor('')
      setLaboratorio('')
      setObservacao('')
      setDataHora(paraTextoLocal(new Date()))
      setErro('')
      setSalvo(true)
    } catch {
      setErro('Não foi possível salvar. Verifique sua conexão e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="cartao" onSubmit={salvar} noValidate>
      <h2>{medicao ? 'Editar registro' : 'Novo registro'}</h2>
      <div className="alternador" role="group" aria-label="O que registrar">
        <button type="button" aria-pressed={info.exame} onClick={() => !info.exame && setTipo('glicemia_jejum')}>
          <Icone nome="gota" /> Glicemia
        </button>
        <button type="button" aria-pressed={!info.exame} onClick={() => setTipo('peso')}>
          <Icone nome="balanca" /> Peso
        </button>
      </div>
      {info.exame && (
        <label>
          Tipo de exame
          <select value={tipo} onChange={(e) => setTipo(e.target.value as Tipo)}>
            {LISTA_TIPOS.filter((t) => TIPOS[t].exame).map((t) => (
              <option key={t} value={t}>
                {TIPOS[t].rotulo}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Valor ({info.unidade})
        <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
      </label>
      <label>
        Data e hora
        <input type="datetime-local" value={dataHora} onChange={(e) => setDataHora(e.target.value)} />
      </label>
      {info.exame && (
        <label>
          Laboratório (opcional)
          <input value={laboratorio} onChange={(e) => setLaboratorio(e.target.value)} />
        </label>
      )}
      <label>
        Observação (opcional)
        <textarea rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
      </label>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
      {salvo && (
        <p className="sucesso" role="status">
          Registro adicionado.
        </p>
      )}
      <button className="principal" disabled={enviando}>{medicao ? 'Salvar' : 'Adicionar'}</button>
    </form>
  )
}
