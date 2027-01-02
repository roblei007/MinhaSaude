import { useState } from 'react'
import type { Aba } from '../App'
import { Anel } from '../componentes/Anel'
import { Banner } from '../componentes/Banner'
import { Grafico, type Referencia } from '../componentes/Grafico'
import { Habitos } from '../componentes/Habitos'
import { Icone, type NomeIcone } from '../componentes/Icone'
import { Metas } from '../componentes/Metas'
import { tentar } from '../dados/eventos'
import { carregarExemplos, limparTudo, removerExemplos } from '../dados/exemplos'
import { calcularImc, filtrar, formatarValor, precisaDeBackup, resumir } from '../dominio/calculos'
import { META_NA_FAIXA_PADRAO, META_REGISTROS_PADRAO, type Faixa, type Medicao, type Perfil } from '../dominio/tipos'
import { LinhaDoTempo } from './LinhaDoTempo'
import { Registrar } from './Registrar'

interface Props {
  medicoes: Medicao[]
  perfil: Perfil
  ir: (aba: Aba) => void
  editar: (medicao: Medicao) => void
}

const PERIODOS = [
  { dias: 7, rotulo: '7 dias' },
  { dias: 30, rotulo: '30 dias' },
  { dias: 90, rotulo: '90 dias' },
  { dias: 365, rotulo: '1 ano' },
  { dias: 0, rotulo: 'Tudo' },
]

const linhas = (faixa: Faixa | undefined): Referencia[] => [
  ...(faixa?.min !== undefined ? [{ valor: faixa.min, rotulo: 'Mínimo' }] : []),
  ...(faixa?.max !== undefined ? [{ valor: faixa.max, rotulo: 'Máximo' }] : []),
]

const numero = (n: number, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

function Indicador({ icone, rotulo, valor, detalhe, percentual }: { icone: NomeIcone; rotulo: string; valor: string; detalhe?: string; percentual?: number }) {
  return (
    <div className="indicador">
      <Icone nome={icone} />
      <span>{rotulo}</span>
      {percentual === undefined ? (
        <strong>{valor}</strong>
      ) : (
        <Anel percentual={percentual} texto={valor} />
      )}
      {detalhe && <span>{detalhe}</span>}
    </div>
  )
}

function Meta({ titulo, atual, alvo, sufixo = '', texto }: { titulo: string; atual?: number; alvo: number; sufixo?: string; texto: string }) {
  const atingida = atual !== undefined && atual >= alvo
  return (
    <div className={atingida ? 'meta atingida' : 'meta'}>
      <div>
        <strong>{titulo}</strong>
        <span>
          {atual === undefined ? '—' : atual + sufixo} / {alvo + sufixo}
        </span>
      </div>
      <progress max={alvo} value={Math.min(atual ?? 0, alvo)} aria-label={titulo} />
      <p className="suave">
        {atingida && <Icone nome="certo" />} {texto}
      </p>
    </div>
  )
}

export function Inicio({ medicoes, perfil, ir, editar }: Props) {
  const [dias, setDias] = useState(365)
  const [confirmando, setConfirmando] = useState(false)
  const periodo = PERIODOS.find((p) => p.dias === dias)!.rotulo
  const doPeriodo = filtrar(medicoes, 'todos', dias || undefined)
  const r = resumir(doPeriodo, perfil.faixas)
  const semana = filtrar(medicoes, 'todos', 7).length

  const alvoFaixa = perfil.metaNaFaixa ?? META_NA_FAIXA_PADRAO
  const alvoSemana = perfil.metaRegistrosSemana ?? META_REGISTROS_PADRAO
  const glicemias = doPeriodo.filter((m) => m.unidade === 'mg/dL')
  const hba1c = doPeriodo.filter((m) => m.tipo === 'hba1c')
  const pesos = doPeriodo.filter((m) => m.tipo === 'peso')

  return (
    <>
      <Banner registrar={() => ir('registrar')} verLinha={() => ir('linha')} />
      <p className="aviso">
        <Icone nome="alerta" />
        <span>Os dados ficam salvos na sua conta, na nuvem. Este app é para acompanhamento pessoal e não substitui orientação médica.</span>
      </p>
      {medicoes.some((m) => m.exemplo) && (
        <div className="aviso">
          <span>Há dados de exemplo (valores e faixas inventados) na tela.</span>
          <button onClick={() => tentar(removerExemplos())}>Remover exemplos</button>
        </div>
      )}
      {precisaDeBackup(medicoes.filter((m) => !m.exemplo).length, perfil.ultimoBackup) && (
        <div className="aviso">
          <span>Faça um backup para ter uma cópia dos seus dados com você.</span>
          <button onClick={() => ir('ajustes')}>Fazer backup</button>
        </div>
      )}

      <div className="painel">
        <div className="coluna">
          <Registrar />
          <button disabled={medicoes.length > 0} onClick={() => tentar(carregarExemplos())}>
            Carregar dados de exemplo
          </button>
          {confirmando ? (
            <div className="aviso">
              <span>Apagar todos os registros e metas? Isso não pode ser desfeito.</span>
              <button
                className="perigo"
                onClick={() => {
                  setConfirmando(false)
                  tentar(limparTudo())
                }}
              >
                Apagar tudo
              </button>
              <button onClick={() => setConfirmando(false)}>Cancelar</button>
            </div>
          ) : (
            <button disabled={medicoes.length === 0} onClick={() => setConfirmando(true)}>
              Limpar tudo
            </button>
          )}
        </div>

        <div className="coluna">
          <section className="cartao">
            <div className="cabecalho">
              <h2>Resumo</h2>
              <div className="periodos" role="group" aria-label="Período">
                {PERIODOS.map((p) => (
                  <button key={p.dias} aria-pressed={dias === p.dias} onClick={() => setDias(p.dias)}>
                    {p.rotulo}
                  </button>
                ))}
              </div>
            </div>
            <div className="indicadores">
              <Indicador icone="gota" rotulo="Glicemia média" valor={r.media === undefined ? '—' : `${numero(r.media)} mg/dL`} />
              <Indicador icone="variacao" rotulo="Mín / máx" valor={r.minimo === undefined ? '—' : `${numero(r.minimo)} / ${numero(r.maximo!)}`} />
              <Indicador icone="alvo" percentual={r.naFaixa} rotulo="Na faixa" valor={r.naFaixa === undefined ? '—' : `${r.naFaixa}%`} />
              <Indicador icone="dna" rotulo="Última HbA1c" valor={hba1c[0] ? `${formatarValor(hba1c[0].valor, 'hba1c')}%` : '—'} />
              <Indicador
                icone="balanca"
                rotulo="Peso atual"
                valor={r.pesoAtual === undefined ? '—' : `${formatarValor(r.pesoAtual, 'peso')} kg`}
                detalhe={r.pesoAtual !== undefined && perfil.alturaCm ? `IMC ${numero(calcularImc(r.pesoAtual, perfil.alturaCm), 1)}` : undefined}
              />
              <Indicador
                icone="tendencia"
                rotulo="Variação de peso"
                valor={r.variacaoPeso === undefined ? '—' : `${r.variacaoPeso > 0 ? '+' : ''}${numero(r.variacaoPeso, 1)} kg`}
              />
            </div>
          </section>

          <section className="cartao">
            <h2>Suas metas</h2>
            <Meta
              titulo={`Glicemia na faixa (${periodo})`}
              atual={r.naFaixa}
              alvo={alvoFaixa}
              sufixo="%"
              texto={
                r.naFaixa === undefined
                  ? 'Defina as faixas-alvo e registre uma glicemia.'
                  : r.naFaixa >= alvoFaixa
                    ? 'Meta atingida neste período.'
                    : 'Abaixo da meta neste período.'
              }
            />
            <Meta
              titulo="Registros na semana"
              atual={semana}
              alvo={alvoSemana}
              texto={semana >= alvoSemana ? 'Meta da semana atingida.' : `Faltam ${alvoSemana - semana} registro(s) esta semana.`}
            />
          </section>

          <details className="cartao">
            <summary>Metas e faixas-alvo</summary>
            <Metas perfil={perfil} />
          </details>

          <Habitos />

          <section className="cartao">
            <h2>Glicemia</h2>
            {glicemias.length ? (
              <Grafico titulo="Glicemia" medicoes={glicemias} faixa={perfil.faixas.glicemia_jejum} referencias={linhas(perfil.faixas.glicemia_jejum)} />
            ) : (
              <p className="suave">Nenhuma glicemia neste período.</p>
            )}
            {glicemias.length > 0 && (
              <p className="suave">
                <span className="legenda jejum">Jejum</span> <span className="legenda pos">Pós-sobrecarga</span> · a faixa verde é a de jejum
              </p>
            )}
          </section>

          {hba1c.length > 0 && (
            <section className="cartao">
              <h2>HbA1c (%)</h2>
              <Grafico titulo="HbA1c" medicoes={hba1c} referencias={linhas(perfil.faixas.hba1c)} />
            </section>
          )}

          <section className="cartao">
            <h2>Peso (kg)</h2>
            {pesos.length ? (
              <Grafico titulo="Peso" medicoes={pesos} referencias={perfil.pesoAlvo ? [{ valor: perfil.pesoAlvo, rotulo: 'Meta' }] : []} />
            ) : (
              <p className="suave">Nenhum peso neste período.</p>
            )}
          </section>

          <h2>Histórico</h2>
          <LinhaDoTempo medicoes={medicoes} perfil={perfil} editar={editar} />
        </div>
      </div>
    </>
  )
}
