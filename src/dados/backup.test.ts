import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Medicao } from '../dominio/tipos'
import { gerarBackup, lerBackup, restaurarBackup } from './backup'
import { falhas, inserirMedicoes, lerPerfil, listarMedicoes, salvarPerfil, zerar } from './repositorio.fake'

vi.mock('./repositorio', () => import('./repositorio.fake'))

const peso: Medicao = { tipo: 'peso', dataHora: '2026-12-01T08:00', valor: 82.5, unidade: 'kg', origem: 'manual' }
const semIds = async () => (await listarMedicoes()).map(({ id: _, ...m }) => m)

beforeEach(zerar)

describe('backup', () => {
  it('exporta e restaura os mesmos dados, substituindo os atuais', async () => {
    await inserirMedicoes([peso])
    await salvarPerfil({ id: 1, alturaCm: 178, faixas: { hba1c: { max: 5.7 } } })
    const texto = JSON.stringify(await gerarBackup())

    await inserirMedicoes([{ ...peso, valor: 90 }])
    await restaurarBackup(lerBackup(texto))

    expect(await semIds()).toEqual([peso])
    expect((await lerPerfil())?.faixas.hba1c?.max).toBe(5.7)
  })

  it('rejeita arquivos inválidos', () => {
    expect(() => lerBackup('não é json')).toThrow('JSON')
    expect(() => lerBackup('{"app":"outro"}')).toThrow('não é um backup')
    const ruim = { app: 'minhasaude', versao: 1, perfil: { id: 1, faixas: {} }, medicoes: [{ tipo: 'peso', valor: 'x' }] }
    expect(() => lerBackup(JSON.stringify(ruim))).toThrow('corrompido')
  })

  it('mantém os dados atuais se a gravação falhar', async () => {
    await inserirMedicoes([peso])
    const backup = await gerarBackup()
    falhas.inserir = true
    await expect(restaurarBackup(backup)).rejects.toThrow()
    expect(await semIds()).toEqual([peso])
  })
})
