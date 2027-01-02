import { useState } from 'react'
import { Icone } from './Icone'

export function BotaoTema() {
  const [escuro, setEscuro] = useState(() => document.documentElement.dataset.tema === 'escuro')

  function alternar() {
    const tema = escuro ? 'claro' : 'escuro'
    window.aplicarTema(tema)
    try {
      localStorage.setItem('tema', tema)
    } catch {
      // Sem armazenamento, a escolha vale só até recarregar.
    }
    setEscuro(!escuro)
  }

  return (
    <button className="botao-tema" onClick={alternar}>
      <Icone nome={escuro ? 'sol' : 'lua'} /> {escuro ? 'Tema claro' : 'Tema escuro'}
    </button>
  )
}
