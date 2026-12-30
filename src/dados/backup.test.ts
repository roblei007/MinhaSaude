import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { gerarBackup, lerBackup, restaurarBackup } from './backup'
import { banco } from './banco'

beforeEach(async () => {
  await banco.medicoes.clear()
  await banco.perfil.clear()
})

describe('backup', () => {
  it('exporta, apaga e restaura os mesmos dados', async () => {
    await banco.medicoes.add({ tipo: 'peso', dataHora: '2026-12-01T08:00', valor: 82.5, unidade: 'kg', origem: 'manual' })
    await banco.perfil.put({ id: 1, alturaCm: 178, faixas: { hba1c: { max: 5.7 } } })
    const texto = JSON.stringify(await gerarBackup())
    const originais = await banco.medicoes.toArray()

    await banco.medicoes.clear()
    await banco.perfil.clear()
    await restaurarBackup(lerBackup(texto))

    expect(await banco.medicoes.toArray()).toEqual(originais)
    expect((await banco.perfil.get(1))?.faixas.hba1c?.max).toBe(5.7)
  })

  it('rejeita arquivos inválidos', () => {
    expect(() => lerBackup('não é json')).toThrow('JSON')
    expect(() => lerBackup('{"app":"outro"}')).toThrow('não é um backup')
    const ruim = { app: 'minhasaude', versao: 1, perfil: { id: 1, faixas: {} }, medicoes: [{ tipo: 'peso', valor: 'x' }] }
    expect(() => lerBackup(JSON.stringify(ruim))).toThrow('corrompido')
  })

  it('mantém os dados atuais se a restauração falhar', async () => {
    await banco.medicoes.add({ tipo: 'peso', dataHora: '2026-12-01T08:00', valor: 80, unidade: 'kg', origem: 'manual' })
    const backup = await gerarBackup()
    const repetidos = { ...backup, medicoes: [backup.medicoes[0], backup.medicoes[0]] }
    await expect(restaurarBackup(repetidos)).rejects.toThrow()
    expect(await banco.medicoes.count()).toBe(1)
  })
})
