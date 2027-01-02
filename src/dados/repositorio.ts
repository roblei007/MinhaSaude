// Acesso aos dados da conta. O Row Level Security do banco limita cada consulta ao usuário logado.
import type { Medicao, Perfil } from '../dominio/tipos'
import { deLinhaMedicao, deLinhaPerfil, paraLinhaMedicao, paraLinhaPerfil, type LinhaMedicao, type LinhaPerfil } from './conversao'
import { mudancas } from './eventos'
import { supabase } from './supabase'

// Limite padrão de linhas por resposta da API.
const PAGINA = 1000

async function gravar(consulta: PromiseLike<{ error: Error | null }>): Promise<void> {
  const { error } = await consulta
  if (error) throw error
  mudancas.emitir()
}

export async function listarMedicoes(): Promise<Medicao[]> {
  const linhas: LinhaMedicao[] = []
  for (let inicio = 0; ; inicio += PAGINA) {
    const { data, error } = await supabase.from('medicoes').select('*').order('id').range(inicio, inicio + PAGINA - 1)
    if (error) throw error
    linhas.push(...(data as LinhaMedicao[]))
    if (data.length < PAGINA) return linhas.map(deLinhaMedicao)
  }
}

export async function lerPerfil(): Promise<Perfil | undefined> {
  const { data, error } = await supabase.from('perfil').select('*').maybeSingle()
  if (error) throw error
  return data ? deLinhaPerfil(data as LinhaPerfil) : undefined
}

/** Um único pedido: ou entram todas, ou nenhuma. */
export const inserirMedicoes = (medicoes: Medicao[]) => gravar(supabase.from('medicoes').insert(medicoes.map(paraLinhaMedicao)))

export const atualizarMedicao = (id: number, medicao: Medicao) =>
  gravar(supabase.from('medicoes').update(paraLinhaMedicao(medicao)).eq('id', id))

export const excluirMedicao = (id: number) => gravar(supabase.from('medicoes').delete().eq('id', id))

export const excluirMedicoesAte = (id: number) => gravar(supabase.from('medicoes').delete().lte('id', id))

export const excluirExemplos = () => gravar(supabase.from('medicoes').delete().eq('exemplo', true))

export async function salvarPerfil(perfil: Perfil): Promise<void> {
  const { data, error } = await supabase.auth.getSession()
  if (error || !data.session) throw error ?? new Error('Sessão encerrada.')
  await gravar(supabase.from('perfil').upsert(paraLinhaPerfil(perfil, data.session.user.id)))
}

export async function excluirTudo(): Promise<void> {
  // A API exige um filtro; este abrange todas as linhas visíveis ao usuário.
  await gravar(supabase.from('medicoes').delete().gt('id', 0))
  await gravar(supabase.from('perfil').delete().not('user_id', 'is', null))
}
