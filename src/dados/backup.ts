import { TIPOS, PERFIL_VAZIO, type Medicao, type Perfil, type Tipo } from '../dominio/tipos'
import { banco } from './banco'

export interface Backup {
  app: 'minhasaude'
  versao: 1
  geradoEm: string
  perfil: Perfil
  medicoes: Medicao[]
}

export async function gerarBackup(): Promise<Backup> {
  const [medicoes, perfil] = await Promise.all([banco.medicoes.toArray(), banco.perfil.get(1)])
  return { app: 'minhasaude', versao: 1, geradoEm: new Date().toISOString(), perfil: perfil ?? PERFIL_VAZIO, medicoes }
}

const ehObjeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const numeroOpcional = (v: unknown) => v === undefined || (typeof v === 'number' && Number.isFinite(v))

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
    numeroOpcional(p.alturaCm) &&
    numeroOpcional(p.pesoAlvo) &&
    numeroOpcional(p.metaNaFaixa) &&
    numeroOpcional(p.metaRegistrosSemana) &&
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

/** Substitui todos os dados. Se algo falhar, a transação desfaz tudo. */
export async function restaurarBackup(backup: Backup): Promise<void> {
  await banco.transaction('rw', banco.medicoes, banco.perfil, async () => {
    await banco.medicoes.clear()
    await banco.perfil.clear()
    await banco.medicoes.bulkAdd(backup.medicoes)
    await banco.perfil.put({ ...backup.perfil, ultimoBackup: backup.geradoEm })
  })
}
