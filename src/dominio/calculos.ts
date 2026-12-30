import { TIPOS, type Faixa, type Medicao, type Tipo } from './tipos'

export const DIAS_ATE_AVISAR_BACKUP = 30

/** Aceita "82,5" ou "82.5"; devolve undefined para qualquer outra coisa. */
export function lerNumero(texto: string): number | undefined {
  const limpo = texto.trim().replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(limpo)) return undefined
  return Number(limpo)
}

export function formatarValor(valor: number, tipo: Tipo): string {
  const casas = TIPOS[tipo].casas
  return valor.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })
}

export function formatarData(dataHora: string): string {
  const [ano, mes, dia] = dataHora.slice(0, 10).split('-')
  return `${dia}/${mes}/${ano}`
}

export function paraTextoLocal(data: Date): string {
  const dois = (n: number) => String(n).padStart(2, '0')
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}T${dois(data.getHours())}:${dois(data.getMinutes())}`
}

export function calcularImc(pesoKg: number, alturaCm: number): number {
  return pesoKg / (alturaCm / 100) ** 2
}

/** Mais recente primeiro. */
export function ordenar(medicoes: Medicao[]): Medicao[] {
  return [...medicoes].sort((a, b) => b.dataHora.localeCompare(a.dataHora) || (b.id ?? 0) - (a.id ?? 0))
}

export function filtrar(medicoes: Medicao[], tipo: Tipo | 'todos', dias: number | undefined, agora = new Date()): Medicao[] {
  let desde = ''
  if (dias) {
    const data = new Date(agora)
    data.setDate(data.getDate() - dias)
    desde = paraTextoLocal(data).slice(0, 10)
  }
  return ordenar(medicoes.filter((m) => (tipo === 'todos' || m.tipo === tipo) && m.dataHora >= desde))
}

export function situacaoNaFaixa(valor: number, faixa: Faixa | undefined): 'abaixo' | 'dentro' | 'acima' | undefined {
  if (!faixa || (faixa.min === undefined && faixa.max === undefined)) return undefined
  if (faixa.min !== undefined && valor < faixa.min) return 'abaixo'
  if (faixa.max !== undefined && valor > faixa.max) return 'acima'
  return 'dentro'
}

export function precisaDeBackup(totalMedicoes: number, ultimoBackup: string | undefined, agora = new Date()): boolean {
  if (totalMedicoes === 0) return false
  if (!ultimoBackup) return true
  return agora.getTime() - new Date(ultimoBackup).getTime() > DIAS_ATE_AVISAR_BACKUP * 86_400_000
}

export interface Resumo {
  media?: number
  minimo?: number
  maximo?: number
  /** Percentual das glicemias (mg/dL) com faixa definida que estão dentro dela. */
  naFaixa?: number
  pesoAtual?: number
  variacaoPeso?: number
}

export function resumir(medicoes: Medicao[], faixas: Partial<Record<Tipo, Faixa>>): Resumo {
  const glicemias = medicoes.filter((m) => m.unidade === 'mg/dL')
  const valores = glicemias.map((m) => m.valor)
  const situacoes = glicemias.map((m) => situacaoNaFaixa(m.valor, faixas[m.tipo])).filter((s) => s !== undefined)
  const pesos = ordenar(medicoes.filter((m) => m.tipo === 'peso'))
  return {
    media: valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : undefined,
    minimo: valores.length ? Math.min(...valores) : undefined,
    maximo: valores.length ? Math.max(...valores) : undefined,
    naFaixa: situacoes.length ? Math.round((100 * situacoes.filter((s) => s === 'dentro').length) / situacoes.length) : undefined,
    pesoAtual: pesos[0]?.valor,
    variacaoPeso: pesos.length > 1 ? pesos[0].valor - pesos[pesos.length - 1].valor : undefined,
  }
}
