import { formatarData, formatarValor, ordenar } from '../dominio/calculos'
import { saudacao } from '../dominio/rotina'
import { TIPOS, type Medicao } from '../dominio/tipos'

export function Saudacao({ nome, medicoes }: { nome: string; medicoes: Medicao[] }) {
  const agora = new Date()
  const ultimo = ordenar(medicoes)[0]
  const hoje = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <section className="saudacao">
      <p className="suave">{hoje}</p>
      <h2>
        {saudacao(agora)}, {nome}
      </h2>
      <p className="suave">
        {ultimo
          ? `Último registro: ${TIPOS[ultimo.tipo].rotulo}, ${formatarValor(ultimo.valor, ultimo.tipo)} ${ultimo.unidade}, em ${formatarData(ultimo.dataHora)}.`
          : 'Que tal fazer o seu primeiro registro?'}
      </p>
    </section>
  )
}
