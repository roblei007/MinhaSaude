import { Icone, type NomeIcone } from './Icone'

// Dicas gerais de bem-estar, sem orientação médica individual.
const HABITOS: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: 'copo', titulo: 'Água', texto: 'Deixe uma garrafa por perto ao longo do dia.' },
  { icone: 'movimento', titulo: 'Movimento', texto: 'Levante-se e caminhe um pouco entre as tarefas.' },
  { icone: 'lua', titulo: 'Sono', texto: 'Procure dormir e acordar em horários parecidos.' },
  { icone: 'folha', titulo: 'Alimentação', texto: 'Leve mais frutas e verduras para o prato.' },
]

export function Habitos() {
  return (
    <section className="cartao">
      <h2>Hábitos de bem-estar</h2>
      <ul className="habitos">
        {HABITOS.map((h) => (
          <li key={h.titulo}>
            <div className="holo ilustracao">
              <span className="emblema">
                <Icone nome={h.icone} />
              </span>
            </div>
            <strong>{h.titulo}</strong>
            <p className="suave">{h.texto}</p>
          </li>
        ))}
      </ul>
      <p className="suave">Dicas gerais. Siga a orientação do seu profissional de saúde.</p>
    </section>
  )
}
