import { calcularImc, filtrar, formatarData, formatarValor, ordenar, resumir } from '../dominio/calculos'
import { diasSeguidos } from '../dominio/rotina'
import { META_NA_FAIXA_PADRAO, META_REGISTROS_PADRAO, type Medicao, type Perfil, type Tipo } from '../dominio/tipos'
import { Anel } from './Anel'
import { Holograma } from './Holograma'
import { Icone } from './Icone'

interface Props {
  medicoes: Medicao[]
  perfil: Perfil
}

// Posição de cada marcador sobre a figura, na mesma ordem da lista.
const PONTOS = [
  { x: 106, y: 190 },
  { x: 157, y: 108 },
  { x: 150, y: 296 },
  { x: 150, y: 160 },
]

export function PainelCorpo({ medicoes, perfil }: Props) {
  const recentes = ordenar(medicoes)
  const ultimo = (...tipos: Tipo[]) => recentes.find((m) => tipos.includes(m.tipo))
  const descrever = (m: Medicao | undefined) =>
    m ? { valor: `${formatarValor(m.valor, m.tipo)} ${m.unidade}`, data: formatarData(m.dataHora) } : { valor: '—', data: 'sem registro' }
  const peso = ultimo('peso')
  const imc = peso && perfil.alturaCm ? calcularImc(peso.valor, perfil.alturaCm) : undefined

  const itens = [
    { rotulo: 'Glicemia', ...descrever(ultimo('glicemia_jejum', 'glicemia_pos')) },
    { rotulo: 'HbA1c', ...descrever(ultimo('hba1c')) },
    { rotulo: 'Peso', ...descrever(peso) },
    {
      rotulo: 'IMC',
      valor: imc === undefined ? '—' : imc.toLocaleString('pt-BR', { maximumFractionDigits: 1 }),
      data: imc === undefined ? 'informe altura e peso' : 'peso e altura atuais',
    },
  ]

  return (
    <aside className="lateral esquerda cartao" aria-labelledby="painel-corpo">
      <h2 id="painel-corpo">Seu corpo</h2>
      <div className="holo vitrine">
        <Holograma pontos={PONTOS} />
      </div>
      <ol className="marcadores">
        {itens.map((item, i) => (
          <li key={item.rotulo}>
            <span className="numero">{i + 1}</span>
            <span>
              {item.rotulo}
              <small>{item.data}</small>
            </span>
            <strong>{item.valor}</strong>
          </li>
        ))}
      </ol>
    </aside>
  )
}

export function PainelSemana({ medicoes, perfil }: Props) {
  const semana = filtrar(medicoes, 'todos', 7)
  const { naFaixa } = resumir(semana, perfil.faixas)
  const alvoSemana = perfil.metaRegistrosSemana ?? META_REGISTROS_PADRAO
  const alvoFaixa = perfil.metaNaFaixa ?? META_NA_FAIXA_PADRAO
  const seguidos = diasSeguidos(medicoes)

  return (
    <aside className="lateral direita cartao" aria-labelledby="painel-semana">
      <h2 id="painel-semana">Sua semana</h2>
      <div className="anel-item">
        <Anel percentual={alvoSemana ? Math.min(100, (100 * semana.length) / alvoSemana) : 100} texto={`${semana.length}/${alvoSemana}`} />
        <span>
          Registros<small>meta da semana</small>
        </span>
      </div>
      <div className="anel-item">
        <Anel percentual={naFaixa ?? 0} texto={naFaixa === undefined ? '—' : `${naFaixa}%`} />
        <span>
          Glicemia na faixa<small>meta de {alvoFaixa}%</small>
        </span>
      </div>
      <div className="sequencia">
        <Icone nome="chama" />
        <strong>{seguidos}</strong>
        <span>{seguidos === 1 ? 'dia seguido com registro' : 'dias seguidos com registro'}</span>
      </div>
    </aside>
  )
}
