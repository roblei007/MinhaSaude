import { paraTextoLocal } from '../dominio/calculos'
import { PERFIL_VAZIO, TIPOS, type Medicao, type Tipo } from '../dominio/tipos'
import { excluirExemplos, excluirTudo, inserirMedicoes, lerPerfil, listarMedicoes, salvarPerfil } from './repositorio'

// Valores inventados, só para mostrar o dashboard preenchido.
const EXEMPLOS: [Tipo, number, number][] = [
  ['peso', 160, 86.4], ['peso', 120, 85.1], ['peso', 90, 84.3], ['peso', 60, 83.6], ['peso', 28, 83], ['peso', 14, 82.4], ['peso', 2, 81.9],
  ['glicemia_jejum', 150, 108], ['glicemia_jejum', 100, 103], ['glicemia_jejum', 55, 101], ['glicemia_jejum', 20, 97], ['glicemia_jejum', 3, 94],
  ['glicemia_pos', 100, 148], ['glicemia_pos', 20, 134],
  ['hba1c', 150, 6], ['hba1c', 55, 5.8], ['hba1c', 3, 5.6],
]

export async function carregarExemplos(agora = new Date()): Promise<void> {
  // Nunca mistura exemplos com dados já registrados.
  if ((await listarMedicoes()).length) return
  await inserirMedicoes(
    EXEMPLOS.map(([tipo, diasAtras, valor]): Medicao => {
      const data = new Date(agora)
      data.setDate(data.getDate() - diasAtras)
      return { tipo, valor, dataHora: paraTextoLocal(data), unidade: TIPOS[tipo].unidade, origem: 'manual', exemplo: true }
    }),
  )
  const perfil = (await lerPerfil()) ?? PERFIL_VAZIO
  if (Object.keys(perfil.faixas).length === 0) {
    const faixas = { glicemia_jejum: { min: 70, max: 99 }, glicemia_pos: { min: 70, max: 140 }, hba1c: { max: 5.7 } }
    await salvarPerfil({ ...perfil, faixas, faixasDeExemplo: true })
  }
}

/** Remove só o que veio dos exemplos. */
export async function removerExemplos(): Promise<void> {
  await excluirExemplos()
  const perfil = await lerPerfil()
  if (perfil?.faixasDeExemplo) await salvarPerfil({ ...perfil, faixas: {}, faixasDeExemplo: false })
}

export const limparTudo = excluirTudo
