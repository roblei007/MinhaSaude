// Ícones próprios, todos no mesmo traço. A cor vem do texto em volta.
const DESENHOS = {
  inicio: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',
  linha: 'M6 5v14M6 7h12M6 12h9M6 17h12',
  mais: 'M12 5v14M5 12h14',
  ajustes: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4v6M8 14v6',
  sol: 'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
  lua: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5',
  gota: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11',
  balanca: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1M8 8h8l-1.5 4h-5L8 8M12 12V9.5',
  alvo: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 8a4 4 0 100 8 4 4 0 000-8M12 12h.01',
  variacao: 'M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4',
  tendencia: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  dna: 'M7 3c0 7 10 11 10 18M17 3c0 7-10 11-10 18M9 6h6M9 18h6M10 12h4',
  alerta: 'M12 4l9 16H3l9-16M12 10v4M12 17h.01',
  certo: 'M12 3a9 9 0 100 18 9 9 0 000-18M8 12l3 3 5-6',
  chama: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-4 2-5 0 2 1 3 2 3 2-2 0-5 2-9',
  ampulheta: 'M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18M10 18h4',
  escudo: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6l8-3M8.5 12l2.5 2.5 4.5-5',
  copo: 'M6 4h12l-2 16H8L6 4M7 10c2-1.5 3 1.5 5 0s3-1.5 5 0',
  movimento: 'M14 3a2 2 0 100 4 2 2 0 000-4M13 9l-2 6 4 3-1 4M11 15l-2 4-4 1M13 9L9 10l-1 3M13 9l3 4 3 1',
  folha: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15M5 19c3-5 6-8 10-10',
} as const

export type NomeIcone = keyof typeof DESENHOS

export function Icone({ nome }: { nome: NomeIcone }) {
  return (
    <svg className="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={DESENHOS[nome]} />
    </svg>
  )
}
