import { TIPOS, PERFIL_VAZIO, type Medicao, type Perfil, type Tipo } from '../dominio/tipos'
import { excluirMedicoesAte, inserirMedicoes, lerPerfil, listarMedicoes, salvarPerfil } from './repositorio'

export interface Backup {
  app: 'minhasaude'
  versao: 1
  geradoEm: string
  perfil: Perfil
  medicoes: Medicao[]
}

export async function gerarBackup(): Promise<Backup> {
  const [medicoes, perfil] = await Promise.all([listarMedicoes(), lerPerfil()])
  return { app: 'minhasaude', versao: 1, geradoEm: new Date().toISOString(), perfil: perfil ?? PERFIL_VAZIO, medicoes }
}

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const numeroOpcional = (v: unknown) => v === undefined || (typeof v === 'number' && Number.isFinite(v))
// Mesmos limites das colunas do banco, para a restauração não falhar no meio.
const entre = (v: unknown, min: number, max: number) => v === undefined || (typeof v === 'number' && v >= min && v <= max)

function medicaoValida(m: unknown): boolean {
  return (
    ehObjeto(m) &&
    typeof m.tipo === 'string' &&
    Object.hasOwn(TIPOS, m.tipo) &&
    typeof m.dataHora === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(m.dataHora) &&
    typeof m.valor === 'number' &&
    Number.isFinite(m.valor) &&
    m.unidade === TIPOS[m.tipo as Tipo].unidade &&
    (m.origem === 'manual' || m.origem === 'importado')
  )
}

function perfilValido(p: unknown): boolean {
  return (
    ehObjeto(p) &&
    p.id === 1 &&
    entre(p.alturaCm, 0.1, 9999) &&
    entre(p.pesoAlvo, 0.1, 9999) &&
    entre(p.metaNaFaixa, 0, 100) &&
    entre(p.metaRegistrosSemana, 0, 32767) &&
    ehObjeto(p.faixas) &&
    Object.values(p.faixas).every((f) => ehObjeto(f) && numeroOpcional(f.min) && numeroOpcional(f.max))
  )
}

export function lerBackup(texto: string): Backup {
  let dados: unknown
  try {
    dados = JSON.parse(texto)
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }
  if (!ehObjeto(dados) || dados.app !== 'minhasaude' || dados.versao !== 1) {
    throw new Error('O arquivo não é um backup do MinhaSaúde.')
  }
  if (!Array.isArray(dados.medicoes) || !dados.medicoes.every(medicaoValida) || !perfilValido(dados.perfil)) {
    throw new Error('O backup está corrompido ou incompleto.')
  }
  return dados as unknown as Backup
}

/** Substitui todos os dados. Os novos entram antes de os antigos saírem, para uma falha não perder nada. */
export async function restaurarBackup(backup: Backup): Promise<void> {
  const ultimoAntigo = Math.max(0, ...(await listarMedicoes()).map((m) => m.id!))
  if (backup.medicoes.length) await inserirMedicoes(backup.medicoes)
  await salvarPerfil({ ...backup.perfil, ultimoBackup: backup.geradoEm })
  if (ultimoAntigo) await excluirMedicoesAte(ultimoAntigo)
}
