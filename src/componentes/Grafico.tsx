import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatarData, formatarValor, ordenar } from '../dominio/calculos'
import { TIPOS, type Faixa, type Medicao, type Tipo } from '../dominio/tipos'

export interface Referencia {
  valor: number
  rotulo: string
}

interface Props {
  titulo: string
  medicoes: Medicao[]
  referencias: Referencia[]
  faixa?: Faixa
}

const CORES: Record<Tipo, string> = {
  glicemia_jejum: 'var(--serie-jejum)',
  glicemia_pos: 'var(--serie-pos)',
  hba1c: 'var(--serie-principal)',
  peso: 'var(--serie-principal)',
}

export function Grafico({ titulo, medicoes, referencias, faixa }: Props) {
  // O eixo usa o instante, para o espaçamento refletir o tempo entre os registros.
  const dados = ordenar(medicoes)
    .reverse()
    .map((m) => ({ instante: new Date(m.dataHora).getTime(), dataHora: m.dataHora, [m.tipo]: m.valor }))
  const tipos = [...new Set(medicoes.map((m) => m.tipo))]
  const data = (instante: number) => new Date(instante).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

  return (
    <div role="img" aria-label={`Gráfico de evolução: ${titulo}`}>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={dados} margin={{ top: 12, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis tick={{ fill: 'var(--suave)' }} dataKey="instante" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={data} fontSize={12} />
          <YAxis tick={{ fill: 'var(--suave)' }} width={36} fontSize={12} domain={['auto', 'auto']} tickFormatter={(v: number) => v.toLocaleString('pt-BR')} />
          <Tooltip
            labelFormatter={(_, itens) => (itens[0] ? formatarData(itens[0].payload.dataHora) : '')}
            formatter={(v, _, item) => {
              const tipo = item.dataKey as Tipo
              return [`${formatarValor(Number(v), tipo)} ${TIPOS[tipo].unidade}`, TIPOS[tipo].rotulo]
            }}
          />
          {faixa?.min !== undefined && faixa.max !== undefined && (
            <ReferenceArea y1={faixa.min} y2={faixa.max} fill="var(--bom-linha)" fillOpacity={0.1} ifOverflow="extendDomain" />
          )}
          {referencias.map((r) => (
            <ReferenceLine
              key={r.rotulo}
              y={r.valor}
              stroke="var(--bom-linha)"
              strokeDasharray="4 4"
              ifOverflow="extendDomain"
              label={{ value: r.rotulo, position: 'insideBottomRight', fontSize: 11, fill: 'var(--bom-texto)' }}
            />
          ))}
          {tipos.map((t) => (
            <Line key={t} dataKey={t} stroke={CORES[t]} strokeWidth={2} dot={{ r: 3, fill: 'var(--cartao)' }} connectNulls isAnimationActive={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
