import { describe, expect, it } from 'vitest'
import { diasSeguidos, saudacao } from './rotina'
import type { Medicao } from './tipos'

const em = (dataHora: string): Medicao => ({ tipo: 'peso', dataHora, valor: 80, unidade: 'kg', origem: 'manual' })
const agora = new Date(2027, 0, 2, 10, 0)

describe('rotina', () => {
  it('conta os dias seguidos até hoje, atravessando o ano e sem repetir o mesmo dia', () => {
    const lista = [em('2027-01-02T07:00'), em('2027-01-02T09:00'), em('2027-01-01T08:00'), em('2026-12-31T08:00'), em('2026-12-29T08:00')]
    expect(diasSeguidos(lista, agora)).toBe(3)
  })

  it('mantém a sequência se hoje ainda não tem registro', () => {
    expect(diasSeguidos([em('2027-01-01T08:00')], agora)).toBe(1)
  })

  it('zera quando a sequência foi interrompida ou não há registros', () => {
    expect(diasSeguidos([em('2026-12-30T08:00')], agora)).toBe(0)
    expect(diasSeguidos([], agora)).toBe(0)
  })

  it('saúda conforme a hora', () => {
    expect([3, 5, 12, 18].map((h) => saudacao(new Date(2027, 0, 2, h)))).toEqual(['Boa noite', 'Bom dia', 'Boa tarde', 'Boa noite'])
  })
})
