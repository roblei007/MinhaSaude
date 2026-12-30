import { situacaoNaFaixa } from '../dominio/calculos'
import type { Faixa } from '../dominio/tipos'

const TEXTOS = { abaixo: 'Abaixo da faixa', dentro: 'Na faixa', acima: 'Acima da faixa' }

export function Selo({ valor, faixa }: { valor: number; faixa: Faixa | undefined }) {
  const situacao = situacaoNaFaixa(valor, faixa)
  return situacao ? <span className={`selo ${situacao}`}>{TEXTOS[situacao]}</span> : null
}
