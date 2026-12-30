export const TIPOS = {
  glicemia_jejum: { rotulo: 'Glicemia de jejum', unidade: 'mg/dL', casas: 0, min: 20, max: 1000, exame: true },
  hba1c: { rotulo: 'Hemoglobina glicada (HbA1c)', unidade: '%', casas: 1, min: 3, max: 20, exame: true },
  glicemia_pos: { rotulo: 'Glicemia pós-sobrecarga', unidade: 'mg/dL', casas: 0, min: 20, max: 1000, exame: true },
  peso: { rotulo: 'Peso', unidade: 'kg', casas: 1, min: 20, max: 400, exame: false },
} as const

export type Tipo = keyof typeof TIPOS
export const LISTA_TIPOS = Object.keys(TIPOS) as Tipo[]

export interface Medicao {
  id?: number
  tipo: Tipo
  /** Horário local no formato AAAA-MM-DDTHH:mm (ordenável como texto). */
  dataHora: string
  valor: number
  unidade: string
  origem: 'manual' | 'importado'
  observacao?: string
  laboratorio?: string
  /** Registro criado por "Carregar dados de exemplo". */
  exemplo?: boolean
}

export interface Faixa {
  min?: number
  max?: number
}

export interface Perfil {
  id: 1
  alturaCm?: number
  pesoAlvo?: number
  faixas: Partial<Record<Tipo, Faixa>>
  ultimoBackup?: string
  /** Percentual desejado de glicemias dentro da faixa. */
  metaNaFaixa?: number
  metaRegistrosSemana?: number
  /** As faixas atuais vieram dos dados de exemplo. */
  faixasDeExemplo?: boolean
}

export const META_NA_FAIXA_PADRAO = 80
export const META_REGISTROS_PADRAO = 7

export const PERFIL_VAZIO: Perfil = { id: 1, faixas: {} }
