import { useEffect, useState } from 'react'
import { apagarLocais, enviarLocais, lerLocais, type DadosLocais } from '../dados/legado'

/** Oferece enviar para a conta, ou apagar, o que foi registrado antes do login. */
export function ImportarLocais() {
  const [locais, setLocais] = useState<DadosLocais>()
  const [etapa, setEtapa] = useState<'oferta' | 'confirmar' | 'enviado'>('oferta')
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    // Sem acesso ao armazenamento do navegador, não há o que oferecer.
    lerLocais().then(setLocais, () => setLocais(undefined))
  }, [])

  if (!locais) return null

  async function executar(acao: () => Promise<void>, depois: () => void) {
    setOcupado(true)
    setErro(false)
    try {
      await acao()
      depois()
    } catch {
      setErro(true)
    } finally {
      setOcupado(false)
    }
  }

  const apagar = () => void executar(apagarLocais, () => setLocais(undefined))
  const fechar = () => setLocais(undefined)

  return (
    <div className="aviso">
      {etapa === 'oferta' && (
        <>
          <span>
            Há {locais.medicoes.length} registro(s) e metas salvos neste navegador. Se forem seus, envie-os para a sua conta.
          </span>
          <button disabled={ocupado} onClick={() => void executar(enviarLocais, () => setEtapa('enviado'))}>
            Enviar para minha conta
          </button>
          <button disabled={ocupado} onClick={() => setEtapa('confirmar')}>
            Apagar deste navegador
          </button>
          <button disabled={ocupado} onClick={fechar}>
            Agora não
          </button>
        </>
      )}
      {etapa === 'confirmar' && (
        <>
          <span>Apagar de vez os registros antigos deste navegador? Isso não pode ser desfeito.</span>
          <button className="perigo" disabled={ocupado} onClick={apagar}>
            Apagar
          </button>
          <button disabled={ocupado} onClick={() => setEtapa('oferta')}>
            Cancelar
          </button>
        </>
      )}
      {etapa === 'enviado' && (
        <>
          <span>Enviado para a sua conta. Apagar a cópia que ficou neste navegador?</span>
          <button disabled={ocupado} onClick={apagar}>
            Apagar a cópia
          </button>
          <button disabled={ocupado} onClick={fechar}>
            Manter
          </button>
        </>
      )}
      {erro && (
        <p className="erro" role="alert">
          Não foi possível concluir. Tente de novo.
        </p>
      )}
    </div>
  )
}
