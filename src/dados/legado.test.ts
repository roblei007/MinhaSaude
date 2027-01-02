import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Medicao } from '../dominio/tipos'
import { banco } from './banco'
import { apagarLocais, enviarLocais, lerLocais } from './legado'
import { falhas, lerPerfil, listarMedicoes, salvarPerfil, zerar } from './repositorio.fake'

vi.mock('./repositorio', () => import('./repositorio.fake'))

const peso: Medicao = { tipo: 'peso', dataHora: '2026-12-01T08:00', valor: 82.5, unidade: 'kg', origem: 'manual' }
const guardado = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => guardado.get(k) ?? null,
  setItem: (k: string, v: string) => void guardado.set(k, v),
})

beforeEach(async () => {
  zerar()
  guardado.clear()
  await banco.medicoes.clear()
  await banco.perfil.clear()
})

describe('dados antigos do navegador', () => {
  it('envia os registros reais, sem os de exemplo, e não oferece de novo', async () => {
    await banco.medicoes.bulkAdd([{ ...peso }, { ...peso, valor: 70, exemplo: true }])
    await banco.perfil.put({ id: 1, alturaCm: 178, faixas: {} })

    await enviarLocais()

    expect((await listarMedicoes()).map((m) => m.valor)).toEqual([82.5])
    expect((await lerPerfil())?.alturaCm).toBe(178)
    expect(await lerLocais()).toBeUndefined()
    expect(await banco.medicoes.count()).toBe(2)
  })

  it('não sobrescreve as metas que a conta já tem', async () => {
    await banco.perfil.put({ id: 1, alturaCm: 178, faixas: {} })
    await salvarPerfil({ id: 1, alturaCm: 160, faixas: {} })
    await enviarLocais()
    expect((await lerPerfil())?.alturaCm).toBe(160)
  })

  it('após falha nas metas, tenta só as metas de novo', async () => {
    await banco.medicoes.add({ ...peso })
    await banco.perfil.put({ id: 1, alturaCm: 178, faixas: {} })
    falhas.perfil = true
    await expect(enviarLocais()).rejects.toThrow()
    falhas.perfil = false

    await enviarLocais()

    expect(await listarMedicoes()).toHaveLength(1)
    expect((await lerPerfil())?.alturaCm).toBe(178)
  })

  it('apaga a cópia do navegador quando pedido', async () => {
    await banco.medicoes.add({ ...peso })
    await apagarLocais()
    expect(await lerLocais()).toBeUndefined()
  })

  it('não oferece nada quando o navegador está vazio', async () => {
    expect(await lerLocais()).toBeUndefined()
  })
})
