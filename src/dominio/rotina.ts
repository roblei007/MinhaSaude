import { paraTextoLocal } from './calculos'
import type { Medicao } from './tipos'

/** Dias consecutivos com registro, terminando hoje (ou ontem, se hoje ainda não houve). */
export function diasSeguidos(medicoes: Medicao[], agora = new Date()): number {
  const dias = new Set(medicoes.map((m) => m.dataHora.slice(0, 10)))
  const data = new Date(agora)
  const temRegistro = () => dias.has(paraTextoLocal(data).slice(0, 10))
  const voltarUmDia = () => data.setDate(data.getDate() - 1)

  if (!temRegistro()) voltarUmDia()
  let total = 0
  for (; temRegistro(); voltarUmDia()) total++
  return total
}

export function saudacao(agora = new Date()): string {
  const hora = agora.getHours()
  if (hora >= 5 && hora < 12) return 'Bom dia'
  if (hora >= 12 && hora < 18) return 'Boa tarde'
  return 'Boa noite'
}
