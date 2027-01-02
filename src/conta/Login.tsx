import { useState, type FormEvent } from 'react'
import { tentar } from '../dados/eventos'
import { criarConta, entrar, linkInvalido, pedirNovaSenha, sair, trocarSenha } from './sessao'

const SENHA_MINIMA = 8
const TITULOS = { entrar: 'Entrar', criar: 'Criar conta', recuperar: 'Recuperar senha' }
type Modo = keyof typeof TITULOS

function useEnvio() {
  const [enviando, setEnviando] = useState(false)
  const [mensagem, setMensagem] = useState<{ texto: string; erro?: boolean }>()

  async function enviar(evento: FormEvent, acao: () => Promise<string | void>) {
    evento.preventDefault()
    setEnviando(true)
    setMensagem(undefined)
    try {
      const texto = await acao()
      if (texto) setMensagem({ texto })
    } catch (e) {
      setMensagem({ texto: (e as Error).message, erro: true })
    } finally {
      setEnviando(false)
    }
  }

  const aviso = mensagem && (
    <p className={mensagem.erro ? 'erro' : 'sucesso'} role={mensagem.erro ? 'alert' : 'status'}>
      {mensagem.texto}
    </p>
  )
  return { enviando, enviar, aviso, limpar: () => setMensagem(undefined) }
}

export function Login() {
  const [modo, setModo] = useState<Modo>('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const { enviando, enviar, aviso, limpar } = useEnvio()

  function mudar(novo: Modo) {
    setModo(novo)
    setSenha('')
    limpar()
  }

  async function acao() {
    if (modo === 'entrar') return entrar(email.trim(), senha)
    if (modo === 'recuperar') {
      await pedirNovaSenha(email.trim())
      return 'Se houver uma conta com este e-mail, você receberá um link para criar uma nova senha.'
    }
    if (!nome.trim()) throw new Error('Informe o nome do perfil.')
    if (await criarConta(nome.trim(), email.trim(), senha)) return 'Enviamos um link de confirmação para o seu e-mail.'
  }

  return (
    <form className="cartao" onSubmit={(e) => void enviar(e, acao)}>
      <h2>{TITULOS[modo]}</h2>
      {linkInvalido && (
        <p className="erro" role="alert">
          O link do e-mail venceu ou já foi usado. Peça um novo.
        </p>
      )}
      {modo === 'criar' && (
        <label>
          Nome do perfil
          <input autoComplete="name" required maxLength={60} value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>
      )}
      <label>
        E-mail
        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {modo !== 'recuperar' && (
        <label>
          Senha
          <input
            type="password"
            autoComplete={modo === 'criar' ? 'new-password' : 'current-password'}
            required
            minLength={modo === 'criar' ? SENHA_MINIMA : undefined}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
        </label>
      )}
      {aviso}
      <button className="principal" disabled={enviando}>
        {modo === 'recuperar' ? 'Enviar link' : TITULOS[modo]}
      </button>
      {modo === 'entrar' ? (
        <>
          <button type="button" className="link" onClick={() => mudar('criar')}>
            Criar uma conta
          </button>
          <button type="button" className="link" onClick={() => mudar('recuperar')}>
            Esqueci minha senha
          </button>
        </>
      ) : (
        <button type="button" className="link" onClick={() => mudar('entrar')}>
          Voltar para o login
        </button>
      )}
    </form>
  )
}

/** Aberta pelo link de recuperação enviado por e-mail. */
export function NovaSenha() {
  const [senha, setSenha] = useState('')
  const { enviando, enviar, aviso } = useEnvio()

  return (
    <form className="cartao" onSubmit={(e) => void enviar(e, () => trocarSenha(senha))}>
      <h2>Criar nova senha</h2>
      <label>
        Nova senha
        <input type="password" autoComplete="new-password" required minLength={SENHA_MINIMA} value={senha} onChange={(e) => setSenha(e.target.value)} />
      </label>
      {aviso}
      <button className="principal" disabled={enviando}>
        Salvar senha
      </button>
      <button type="button" className="link" onClick={() => tentar(sair())}>
        Cancelar e sair
      </button>
    </form>
  )
}
