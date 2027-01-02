import { describe, expect, it } from 'vitest'
import type { Medicao, Perfil } from '../dominio/tipos'
import { deLinhaMedicao, deLinhaPerfil, paraLinhaMedicao, paraLinhaPerfil } from './conversao'

describe('conversão entre o app e o banco', () => {
  it('mede ida e volta, sem enviar o id e limpando campos vazios com null', () => {
    const m: Medicao = { id: 5, tipo: 'peso', dataHora: '2026-12-01T08:00', valor: 82.5, unidade: 'kg', origem: 'manual' }
    const linha = paraLinhaMedicao(m)
    expect(linha).not.toHaveProperty('id')
    expect(linha).toMatchObject({ observacao: null, laboratorio: null, exemplo: false })
    expect(deLinhaMedicao({ ...linha, id: 5, data_hora: '2026-12-01T08:00:00' })).toEqual(m)
  })

  it('converte o perfil, arredondando as metas inteiras', () => {
    const p: Perfil = { id: 1, alturaCm: 178, faixas: { hba1c: { max: 5.7 } }, metaNaFaixa: 80.6 }
    const linha = paraLinhaPerfil(p, 'usuario')
    expect(linha).toMatchObject({ user_id: 'usuario', meta_na_faixa: 81, peso_alvo: null })
    expect(deLinhaPerfil(linha)).toEqual({ ...p, metaNaFaixa: 81, faixasDeExemplo: false })
  })
})
