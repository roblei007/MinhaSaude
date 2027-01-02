import type { Session, User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'
import { supabase } from '../dados/supabase'

// Registrado ao carregar o módulo, para não perder o aviso do link de troca de senha.
// Fica no localStorage junto com a sessão, para recarregar a página não pular a troca de senha.
const RECUPERANDO = 'minhasaude-recuperando'
let recuperando = localStorage.getItem(RECUPERANDO) === '1'
supabase.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') {
    recuperando = true
    localStorage.setItem(RECUPERANDO, '1')
  }
  if (evento === 'USER_UPDATED' || evento === 'SIGNED_OUT') {
    recuperando = false
    localStorage.removeItem(RECUPERANDO)
  }
})

/** O link do e-mail volta com o erro no endereço quando venceu ou já foi usado. */
export const linkInvalido = new URLSearchParams(window.location.hash.slice(1)).has('error_code')

/** session é undefined enquanto ainda não se sabe se há alguém logado. */
export function useSessao() {
  const [estado, setEstado] = useState<{ session?: Session | null; recuperando: boolean }>({ recuperando })

  useEffect(() => {
    // O ouvinte do módulo foi registrado antes, então `recuperando` já está atualizado aqui.
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      setEstado({ session, recuperando })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return estado
}

// Para onde os links enviados por e-mail voltam.
const retorno = () => window.location.origin + window.location.pathname

const MENSAGENS: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
  user_already_exists: 'Já existe uma conta com este e-mail.',
  weak_password: 'Escolha uma senha mais forte.',
  same_password: 'A nova senha precisa ser diferente da atual.',
  over_email_send_rate_limit: 'Muitos e-mails em pouco tempo. Aguarde alguns minutos.',
  over_request_rate_limit: 'Muitas tentativas. Aguarde alguns minutos.',
}

function verificar(error: { code?: string } | null): void {
  if (error) throw new Error(MENSAGENS[error.code ?? ''] ?? 'Não foi possível concluir. Verifique sua conexão e tente de novo.')
}

export async function entrar(email: string, senha: string) {
  verificar((await supabase.auth.signInWithPassword({ email, password: senha })).error)
}

/** Devolve true quando falta confirmar o e-mail. */
export async function criarConta(nome: string, email: string, senha: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({ email, password: senha, options: { data: { nome }, emailRedirectTo: retorno() } })
  verificar(error)
  return !data.session
}

export async function pedirNovaSenha(email: string) {
  verificar((await supabase.auth.resetPasswordForEmail(email, { redirectTo: retorno() })).error)
}

export async function trocarSenha(senha: string) {
  verificar((await supabase.auth.updateUser({ password: senha })).error)
}

/** Encerra só a sessão deste aparelho. */
export async function sair() {
  verificar((await supabase.auth.signOut({ scope: 'local' })).error)
}

export const nomeDoUsuario = (usuario: User): string => String(usuario.user_metadata.nome || usuario.email)
