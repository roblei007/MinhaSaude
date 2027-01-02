import { CenaCorrida } from './CenaCorrida'

export function Banner({ registrar, verLinha }: { registrar: () => void; verLinha: () => void }) {
  return (
    <section className="banner holo" aria-labelledby="banner-titulo">
      <div className="banner-texto">
        <p className="banner-selo">Seu diário de saúde</p>
        <h2 id="banner-titulo">
          Sua saúde na <em>linha do tempo</em>
        </h2>
        <p>Registre exames de glicemia e pesagens, acompanhe suas metas e veja a sua evolução em um só lugar.</p>
        <div className="banner-acoes">
          <button className="banner-principal" onClick={registrar}>
            Registrar agora →
          </button>
          <button className="banner-secundario" onClick={verLinha}>
            Ver linha do tempo
          </button>
        </div>
      </div>
      <CenaCorrida />
    </section>
  )
}
