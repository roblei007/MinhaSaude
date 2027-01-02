import { useState, type FormEvent } from 'react'
import { salvarPerfil } from '../dados/repositorio'
import { lerNumero } from '../dominio/calculos'
import { LISTA_TIPOS, META_NA_FAIXA_PADRAO, META_REGISTROS_PADRAO, TIPOS, type Perfil, type Tipo } from '../dominio/tipos'

const paraCampo = (n: number | undefined) => (n === undefined ? '' : String(n).replace('.', ','))
const TIPOS_EXAME = LISTA_TIPOS.filter((t) => TIPOS[t].exame)

type Mensagem = { texto: string; erro?: boolean } | undefined

function Formulario({ perfil, mensagem, setMensagem }: { perfil: Perfil; mensagem: Mensagem; setMensagem: (m: Mensagem) => void }) {
  const [campos, setCampos] = useState<Record<string, string>>(() => ({
    alturaCm: paraCampo(perfil.alturaCm),
    pesoAlvo: paraCampo(perfil.pesoAlvo),
    metaNaFaixa: paraCampo(perfil.metaNaFaixa ?? META_NA_FAIXA_PADRAO),
    metaRegistrosSemana: paraCampo(perfil.metaRegistrosSemana ?? META_REGISTROS_PADRAO),
    ...Object.fromEntries(
      TIPOS_EXAME.flatMap((t) => [
        [`${t}.min`, paraCampo(perfil.faixas[t]?.min)],
        [`${t}.max`, paraCampo(perfil.faixas[t]?.max)],
      ]),
    ),
  }))
  const campo = (nome: string, rotulo: string) => (
    <label>
      {rotulo}
      <input
        inputMode="decimal"
        value={campos[nome]}
        onChange={(e) => {
          setCampos({ ...campos, [nome]: e.target.value })
          setMensagem(undefined)
        }}
      />
    </label>
  )

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    const numeros: Record<string, number | undefined> = {}
    for (const [nome, texto] of Object.entries(campos)) {
      numeros[nome] = lerNumero(texto)
      if (texto.trim() && !numeros[nome]) {
        setMensagem({ texto: 'Use apenas números maiores que zero.', erro: true })
        return
      }
    }
    const faixas: Perfil['faixas'] = {}
    for (const t of TIPOS_EXAME) {
      const min = numeros[`${t}.min`]
      const max = numeros[`${t}.max`]
      if (min !== undefined && max !== undefined && min > max) {
        setMensagem({ texto: `${TIPOS[t as Tipo].rotulo}: o mínimo é maior que o máximo.`, erro: true })
        return
      }
      if (min !== undefined || max !== undefined) faixas[t] = { min, max }
    }
    if ((numeros.metaNaFaixa ?? 0) > 100) {
      setMensagem({ texto: 'A meta na faixa vai até 100%.', erro: true })
      return
    }
    const { alturaCm, pesoAlvo, metaNaFaixa, metaRegistrosSemana } = numeros
    try {
      await salvarPerfil({ ...perfil, id: 1, alturaCm, pesoAlvo, metaNaFaixa, metaRegistrosSemana, faixas, faixasDeExemplo: false })
      setMensagem({ texto: 'Metas salvas.' })
    } catch {
      setMensagem({ texto: 'Não foi possível salvar. Verifique sua conexão e os valores informados.', erro: true })
    }
  }

  return (
    <form className="campos" onSubmit={salvar}>
      {campo('alturaCm', 'Altura (cm)')}
      {campo('pesoAlvo', 'Peso-alvo (kg)')}
      {campo('metaNaFaixa', 'Meta de glicemias na faixa (%)')}
      {campo('metaRegistrosSemana', 'Meta de registros por semana')}
      <p className="suave">Faixas de referência: preencha com os valores combinados com seu médico.</p>
      {TIPOS_EXAME.map((t) => (
        <fieldset key={t}>
          <legend>
            {TIPOS[t].rotulo} ({TIPOS[t].unidade})
          </legend>
          {campo(`${t}.min`, 'Mínimo')}
          {campo(`${t}.max`, 'Máximo')}
        </fieldset>
      ))}
      {mensagem && (
        <p className={mensagem.erro ? 'erro' : 'sucesso'} role="status">
          {mensagem.texto}
        </p>
      )}
      <button className="principal">Salvar metas</button>
    </form>
  )
}

export function Metas({ perfil }: { perfil: Perfil }) {
  // Fica aqui para a mensagem sobreviver à recarga do formulário.
  const [mensagem, setMensagem] = useState<Mensagem>()
  // Recarrega o formulário quando o perfil muda (ao salvar ou restaurar).
  const chave = JSON.stringify([perfil.alturaCm, perfil.pesoAlvo, perfil.metaNaFaixa, perfil.metaRegistrosSemana, perfil.faixas])
  return <Formulario key={chave} perfil={perfil} mensagem={mensagem} setMensagem={setMensagem} />
}
