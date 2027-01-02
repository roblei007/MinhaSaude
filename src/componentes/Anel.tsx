import type { CSSProperties } from 'react'

export function Anel({ percentual, texto }: { percentual: number; texto: string }) {
  return (
    <div className="anel" style={{ '--p': percentual } as CSSProperties}>
      <strong>{texto}</strong>
    </div>
  )
}
