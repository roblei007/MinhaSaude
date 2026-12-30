import Dexie, { type Table } from 'dexie'
import type { Medicao, Perfil } from '../dominio/tipos'

class Banco extends Dexie {
  medicoes!: Table<Medicao, number>
  perfil!: Table<Perfil, number>

  constructor() {
    super('minhasaude')
    this.version(1).stores({ medicoes: '++id, tipo, dataHora', perfil: 'id' })
  }
}

export const banco = new Banco()
