import { describe, expect, it } from 'vitest'
import { calcularImc, filtrar, lerNumero, ordenar, precisaDeBackup, resumir, situacaoNaFaixa } from './calculos'
import type { Medicao } from './tipos'

const peso = (id: number, dataHora: string): Medicao => ({ id, tipo: 'peso', dataHora, valor: 80, unidade: 'kg', origem: 'manual' })

describe('cálculos', () => {
  it('lê decimais com vírgula ou ponto e rejeita o resto', () => {
    expect(lerNumero(' 82,5 ')).toBe(82.5)
    expect(lerNumero('82.5')).toBe(82.5)
    for (const ruim of ['', 'abc', '-1', '1.234,5', '1e3']) expect(lerNumero(ruim)).toBeUndefined()
  })

  it('calcula o IMC', () => {
    expect(calcularImc(80, 178)).toBeCloseTo(25.25, 2)
  })

  it('ordena do mais recente para o mais antigo', () => {
    const lista = [peso(1, '2026-01-10T08:00'), peso(2, '2026-03-01T08:00'), peso(3, '2026-02-01T08:00')]
    expect(ordenar(lista).map((m) => m.id)).toEqual([2, 3, 1])
  })

  it('filtra por tipo e período', () => {
    const lista = [peso(1, '2026-01-10T08:00'), peso(2, '2026-12-01T08:00')]
    const agora = new Date(2026, 11, 29)
    expect(filtrar(lista, 'todos', 30, agora).map((m) => m.id)).toEqual([2])
    expect(filtrar(lista, 'hba1c', undefined, agora)).toEqual([])
  })

  it('compara com a faixa', () => {
    expect(situacaoNaFaixa(99, { min: 70, max: 99 })).toBe('dentro')
    expect(situacaoNaFaixa(100, { max: 99 })).toBe('acima')
    expect(situacaoNaFaixa(60, { min: 70 })).toBe('abaixo')
    expect(situacaoNaFaixa(60, undefined)).toBeUndefined()
  })

  it('resume o período', () => {
    const glicemia = (valor: number, dataHora: string): Medicao => ({ tipo: 'glicemia_jejum', dataHora, valor, unidade: 'mg/dL', origem: 'manual' })
    const lista = [glicemia(90, '2026-01-01T08:00'), glicemia(110, '2026-02-01T08:00'), peso(1, '2026-01-01T08:00'), { ...peso(2, '2026-02-01T08:00'), valor: 78 }]
    expect(resumir(lista, { glicemia_jejum: { max: 99 } })).toEqual({ media: 100, minimo: 90, maximo: 110, naFaixa: 50, pesoAtual: 78, variacaoPeso: -2 })
    expect(resumir([], {})).toEqual({})
  })

  it('avisa sobre backup ausente ou antigo', () => {
    const agora = new Date('2026-12-29T12:00:00Z')
    expect(precisaDeBackup(0, undefined, agora)).toBe(false)
    expect(precisaDeBackup(1, undefined, agora)).toBe(true)
    expect(precisaDeBackup(1, '2026-12-20T12:00:00Z', agora)).toBe(false)
    expect(precisaDeBackup(1, '2026-11-01T12:00:00Z', agora)).toBe(true)
  })
})
