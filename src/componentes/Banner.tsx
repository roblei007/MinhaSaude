export function Banner({ registrar, verLinha }: { registrar: () => void; verLinha: () => void }) {
  return (
    <section className="banner" aria-labelledby="banner-titulo">
      <div className="banner-texto">
        <p className="banner-selo">Seu diário de saúde</p>
        <h2 id="banner-titulo">Sua saúde na linha do tempo</h2>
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
      <svg className="banner-arte" viewBox="0 0 240 180" aria-hidden="true">
        <circle cx="120" cy="90" r="86" fill="#fff" opacity="0.08" />
        <circle cx="120" cy="90" r="62" fill="#fff" opacity="0.1" />
        <path
          d="M120 132C82 108 66 88 66 70c0-15 11-26 26-26 12 0 22 7 28 17 6-10 16-17 28-17 15 0 26 11 26 26 0 18-16 38-54 62Z"
          fill="#f5c542"
          opacity="0.35"
        />
        <path d="M14 94h62l12-24 18 52 18-70 16 56 10-14h76" fill="none" stroke="#f5c542" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </section>
  )
}
