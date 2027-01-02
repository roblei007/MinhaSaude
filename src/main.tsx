import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Acesso } from './conta/Acesso'
import './estilo.css'

// Protege os registros antigos do navegador, caso ainda não tenham sido enviados à conta.
void navigator.storage?.persist?.()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Acesso />
  </StrictMode>,
)
