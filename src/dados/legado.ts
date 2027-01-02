// Registros gravados no navegador antes de existir login (IndexedDB).
import type { Medicao, Perfil } from '../dominio/tipos'
import { banco } from './banco'
import { inserirMedicoes, lerPerfil, salvarPerfil } from './repositorio'

const REGISTROS_ENVIADOS = 'minhasaude-local-registros-enviados'
const TUDO_ENVIADO = 'minhasaude-local-enviado'

export interface DadosLocais {
  medicoes: Medicao[]
  perfil?: Perfil
}

/** Devolve undefined quando não há nada a oferecer. Os exemplos não contam. */
export async function lerLocais(): Promise<DadosLocais | undefined> {
  if (localStorage.getItem(TUDO_ENVIADO)) return undefined
  const medicoes = localStorage.getItem(REGISTROS_ENVIADOS) ? [] : await banco.medicoes.filter((m) => !m.exemplo).toArray()
  const salvo = await banco.perfil.get(1)
  const perfil = salvo?.faixasDeExemplo ? { ...salvo, faixas: {}, faixasDeExemplo: false } : salvo
  return medicoes.length || perfil ? { medicoes, perfil } : undefined
}

/** Copia para a conta. O original continua no navegador. */
export async function enviarLocais(): Promise<void> {
  const locais = await lerLocais()
  if (!locais) return
  if (locais.medicoes.length) await inserirMedicoes(locais.medicoes)
  // Marca logo após os registros, para uma nova tentativa não duplicá-los.
  localStorage.setItem(REGISTROS_ENVIADOS, new Date().toISOString())
  if (locais.perfil && !(await lerPerfil())) await salvarPerfil(locais.perfil)
  localStorage.setItem(TUDO_ENVIADO, new Date().toISOString())
}

/** Apaga de vez os registros antigos guardados neste navegador. */
export async function apagarLocais(): Promise<void> {
  await banco.transaction('rw', banco.medicoes, banco.perfil, async () => {
    await banco.medicoes.clear()
    await banco.perfil.clear()
  })
}
