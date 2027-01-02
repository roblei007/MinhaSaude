import { useCallback, useEffect, useRef, useState } from 'react'
import { PERFIL_VAZIO, type Medicao, type Perfil } from '../dominio/tipos'
import { mudancas } from './eventos'
import { lerPerfil, listarMedicoes } from './repositorio'

export function useDados() {
  const [dados, setDados] = useState<{ medicoes: Medicao[]; perfil: Perfil }>()
  const [erro, setErro] = useState(false)
  const pedido = useRef(0)

  const carregar = useCallback(async () => {
    const atual = ++pedido.current
    try {
      const [medicoes, perfil] = await Promise.all([listarMedicoes(), lerPerfil()])
      // Ignora respostas que chegaram depois de um pedido mais novo.
      if (atual !== pedido.current) return
      setDados({ medicoes, perfil: perfil ?? PERFIL_VAZIO })
      setErro(false)
    } catch {
      if (atual === pedido.current) setErro(true)
    }
  }, [])

  useEffect(() => {
    void carregar()
    return mudancas.ouvir(() => void carregar())
  }, [carregar])

  return { dados, erro, carregar }
}
