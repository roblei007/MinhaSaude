// Ilustração própria: pessoa correndo em "holograma", com painéis flutuantes e linha de batimento.
// Os painéis não mostram números, para não parecerem dados de quem usa o app.
const MEMBROS = [
  'M196 78L176 140', // tronco
  'M191 92L156 100L140 74', // braço de trás
  'M191 92L218 122L246 108', // braço da frente
  'M176 140L144 172L100 166', // perna de trás
  'M176 140L220 166L210 218', // perna da frente
]
const JUNTAS = [[191, 92], [156, 100], [140, 74], [218, 122], [246, 108], [176, 140], [144, 172], [100, 166], [220, 166], [210, 218]]
const BATIMENTO = 'M0 246h70l10-14 10 30 12-48 12 44 9-12h62l10-14 10 30 12-48 12 44 9-12h122'

export function CenaCorrida() {
  return (
    <svg className="cena" viewBox="0 0 360 280" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="180" cy="228" rx="110" ry="14" stroke="#38d6ff" opacity="0.35" />
      <ellipse cx="180" cy="228" rx="70" ry="8" stroke="#38d6ff" strokeWidth="2" opacity="0.7" />
      <circle cx="180" cy="128" r="106" stroke="#38d6ff" strokeDasharray="3 8" opacity="0.2" />

      {/* Rastro de movimento */}
      <path d="M52 92h48M36 118h58M60 144h34" stroke="#38d6ff" strokeWidth="3" opacity="0.5" />

      <g stroke="#38d6ff" strokeWidth="20" opacity="0.3">
        {MEMBROS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g stroke="#8be9ff" strokeWidth="2.5">
        {MEMBROS.map((d) => (
          <path key={d} d={d} />
        ))}
        <circle cx="208" cy="52" r="17" fill="#38d6ff" fillOpacity="0.25" />
      </g>
      <g fill="#e8f6ff">
        {JUNTAS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
        ))}
      </g>

      <g className="flutua" stroke="#8be9ff">
        <rect x="6" y="22" width="84" height="52" rx="10" fill="#0d2a4d" fillOpacity="0.85" opacity="0.9" />
        <path d="M20 60V48M32 60V38M44 60V52M56 60V34M68 60V44M78 60V40" strokeWidth="5" />
      </g>
      <g className="flutua atrasado" stroke="#8be9ff">
        <rect x="272" y="30" width="80" height="56" rx="10" fill="#0d2a4d" fillOpacity="0.85" opacity="0.9" />
        <path d="M312 74c-22-13-20-30-9-30 5 0 9 4 9 8 0-4 4-8 9-8 11 0 13 17-9 30Z" strokeWidth="2.5" />
      </g>
      <g className="flutua" stroke="#8be9ff">
        <rect x="278" y="142" width="70" height="56" rx="10" fill="#0d2a4d" fillOpacity="0.85" opacity="0.9" />
        <path d="M313 152c9 11 13 17 13 23a13 13 0 01-26 0c0-6 4-12 13-23Z" strokeWidth="2.5" />
      </g>

      <path d={BATIMENTO} stroke="#38d6ff" strokeWidth="2" opacity="0.35" />
      <path className="pulso" d={BATIMENTO} pathLength="100" stroke="#e8f6ff" strokeWidth="3" />
    </svg>
  )
}
