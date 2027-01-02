// Repositório em memória para os testes, com o mesmo contrato de repositorio.ts.
import type { Medicao, Perfil } from '../dominio/tipos'

let medicoes: Medicao[] = []
let perfil: Perfil | undefined
let proximoId = 1
export const falhas = { inserir: false, perfil: false }

export function zerar() {
  medicoes = []
  perfil = undefined
  proximoId = 1
  falhas.inserir = false
  falhas.perfil = false
}

export const listarMedicoes = async () => medicoes.map((m) => ({ ...m }))
export const lerPerfil = async () => perfil
export async function inserirMedicoes(novas: Medicao[]) {
  if (falhas.inserir) throw new Error('falha')
  medicoes = [...medicoes, ...novas.map((m) => ({ ...m, id: proximoId++ }))]
}
export async function excluirMedicoesAte(id: number) {
  medicoes = medicoes.filter((m) => m.id! > id)
}
export async function excluirExemplos() {
  medicoes = medicoes.filter((m) => !m.exemplo)
}
export async function salvarPerfil(novo: Perfil) {
  if (falhas.perfil) throw new Error('falha')
  perfil = { ...novo }
}
export async function excluirTudo() {
  medicoes = []
  perfil = undefined
}
