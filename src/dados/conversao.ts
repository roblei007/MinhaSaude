// Traduz entre os tipos do app e as colunas de supabase/migrations.
import type { Medicao, Perfil, Tipo } from '../dominio/tipos'

export interface LinhaMedicao {
  id?: number
  tipo: Tipo
  data_hora: string
  valor: number
  unidade: string
  origem: Medicao['origem']
  observacao: string | null
  laboratorio: string | null
  exemplo: boolean
}

export interface LinhaPerfil {
  user_id: string
  altura_cm: number | null
  peso_alvo: number | null
  faixas: Perfil['faixas']
  ultimo_backup: string | null
  meta_na_faixa: number | null
  meta_registros_semana: number | null
  faixas_de_exemplo: boolean
}

const inteiro = (n: number | undefined) => (n === undefined ? null : Math.round(n))

/** O id fica de fora: quem gera é o banco. */
export const paraLinhaMedicao = (m: Medicao): LinhaMedicao => ({
  tipo: m.tipo,
  data_hora: m.dataHora,
  valor: m.valor,
  unidade: m.unidade,
  origem: m.origem,
  observacao: m.observacao ?? null,
  laboratorio: m.laboratorio ?? null,
  exemplo: m.exemplo ?? false,
})

export const deLinhaMedicao = (l: LinhaMedicao): Medicao => ({
  id: l.id,
  tipo: l.tipo,
  dataHora: l.data_hora.slice(0, 16),
  valor: l.valor,
  unidade: l.unidade,
  origem: l.origem,
  ...(l.observacao !== null && { observacao: l.observacao }),
  ...(l.laboratorio !== null && { laboratorio: l.laboratorio }),
  ...(l.exemplo && { exemplo: true }),
})

export const paraLinhaPerfil = (p: Perfil, userId: string): LinhaPerfil => ({
  user_id: userId,
  altura_cm: p.alturaCm ?? null,
  peso_alvo: p.pesoAlvo ?? null,
  faixas: p.faixas,
  ultimo_backup: p.ultimoBackup ?? null,
  meta_na_faixa: inteiro(p.metaNaFaixa),
  meta_registros_semana: inteiro(p.metaRegistrosSemana),
  faixas_de_exemplo: p.faixasDeExemplo ?? false,
})

export const deLinhaPerfil = (l: LinhaPerfil): Perfil => ({
  id: 1,
  faixas: l.faixas,
  faixasDeExemplo: l.faixas_de_exemplo,
  ...(l.altura_cm !== null && { alturaCm: l.altura_cm }),
  ...(l.peso_alvo !== null && { pesoAlvo: l.peso_alvo }),
  ...(l.ultimo_backup !== null && { ultimoBackup: l.ultimo_backup }),
  ...(l.meta_na_faixa !== null && { metaNaFaixa: l.meta_na_faixa }),
  ...(l.meta_registros_semana !== null && { metaRegistrosSemana: l.meta_registros_semana }),
})
