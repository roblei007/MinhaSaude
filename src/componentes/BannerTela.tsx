import { Icone, type NomeIcone } from './Icone'

const TELAS = {
  linha: { titulo: 'Sua história', texto: 'Cada exame e cada pesagem, em ordem no tempo.', icones: ['ampulheta'] },
  registrar: { titulo: 'Hora de anotar', texto: 'Guarde o resultado do exame ou o peso de hoje.', icones: ['gota', 'balanca'] },
  ajustes: { titulo: 'Do seu jeito', texto: 'Ajuste suas metas e guarde uma cópia dos seus dados.', icones: ['escudo'] },
} satisfies Record<string, { titulo: string; texto: string; icones: NomeIcone[] }>

export function BannerTela({ tela }: { tela: keyof typeof TELAS }) {
  const { titulo, texto, icones } = TELAS[tela]
  return (
    <section className="banner-tela holo">
      <div>
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </div>
      <div className="emblemas">
        {icones.map((nome) => (
          <span key={nome} className="emblema">
            <Icone nome={nome as NomeIcone} />
          </span>
        ))}
      </div>
    </section>
  )
}
