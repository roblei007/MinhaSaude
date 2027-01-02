// Ilustração própria: figura em "holograma" sobre uma base, com mostradores ao redor.
// Fica sempre sobre o painel escuro (.holo), por isso usa cores fixas.
import { useId } from 'react'

const CORPO =
  'M150 22c13 0 22 10 22 24 0 10-4 18-10 22l1 9c14 4 27 8 32 17 6 11 8 34 11 52l10 48c2 9-9 12-12 3l-15-46c-3-10-6-22-9-30-1 18-6 30-7 44 4 12 8 25 7 42l-6 49-4 52c3 7 9 12 2 14h-14c-4-2-2-9-2-15l-2-52-4-40-4 40-2 52c0 6 2 13-2 15h-14c-7-2-1-7 2-14l-4-52-6-49c-1-17 3-30 7-42-1-14-6-26-7-44-3 8-6 20-9 30l-15 46c-3 9-14 6-12-3l10-48c3-18 5-41 11-52 5-9 18-13 32-17l1-9c-6-4-10-12-10-22 0-14 9-24 22-24Z'

const MOSTRADORES = [
  { x: 44, y: 70, desenho: 'M-11 0h5l3-8 5 16 4-11 2 3h5' },
  { x: 256, y: 70, desenho: 'M0-11c5 7 8 10 8 14a8 8 0 0 1-16 0c0-4 3-7 8-14Z' },
  { x: 36, y: 168, desenho: 'M0 8C-14-1-11-10-5-10c3 0 5 3 5 5 0-2 2-5 5-5 6 0 9 9-5 18Z' },
  { x: 264, y: 168, desenho: 'M-9 8V1M-3 8V-6M3 8V-2M9 8V-9' },
]

/** Com `pontos`, troca os mostradores por marcadores numerados sobre a figura. */
export function Holograma({ pontos }: { pontos?: { x: number; y: number }[] }) {
  const recorte = useId()
  return (
    <svg className="holograma" viewBox={pontos ? '60 0 180 340' : '0 0 300 340'} fill="none" aria-hidden="true">
      <defs>
        <clipPath id={recorte}>
          <path d={CORPO} />
        </clipPath>
      </defs>

      <g stroke="#38d6ff">
        <ellipse cx="150" cy="312" rx="112" ry="20" opacity="0.25" />
        <ellipse cx="150" cy="310" rx="82" ry="14" opacity="0.55" strokeWidth="2" />
        <ellipse cx="150" cy="308" rx="52" ry="8" opacity="0.9" strokeWidth="2" />
        <circle cx="150" cy="150" r="128" opacity="0.14" strokeDasharray="3 7" />
        {!pontos && <path d="M68 70h32l14 18M232 70h-32l-14 18M60 168h30l16-14M240 168h-30l-16-14" opacity="0.4" />}
      </g>

      <path d={CORPO} fill="#38d6ff" fillOpacity="0.1" />
      <g clipPath={`url(#${recorte})`} stroke="#38d6ff" opacity="0.45">
        {Array.from({ length: 28 }, (_, i) => (
          <ellipse key={i} cx="150" cy={26 + i * 10} rx="80" ry="5" />
        ))}
        <path d="M150 20v290M132 70v240M168 70v240" />
      </g>
      <path d={CORPO} stroke="#8be9ff" strokeWidth="1.6" />
      {pontos ? (
        pontos.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <circle r="12" fill="#04121f" stroke="#8be9ff" strokeWidth="1.5" />
            <text fill="#e8f6ff" fontSize="14" fontWeight="700" textAnchor="middle" dy="5">
              {i + 1}
            </text>
          </g>
        ))
      ) : (
        <>
          <circle cx="157" cy="108" r="5" fill="#8be9ff" />
          <circle cx="157" cy="108" r="11" stroke="#8be9ff" opacity="0.6" />
          {MOSTRADORES.map((m) => (
            <g key={m.desenho} transform={`translate(${m.x} ${m.y})`} stroke="#8be9ff">
              <circle r="24" fill="#38d6ff" fillOpacity="0.08" opacity="0.8" />
              <circle r="29" strokeDasharray="30 16" opacity="0.45" />
              <path d={m.desenho} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}
