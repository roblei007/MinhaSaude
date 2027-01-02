// Avisa a tela quando os dados mudam ou quando uma ação falha.
function canal<T>() {
  const ouvintes = new Set<(valor: T) => void>()
  return {
    emitir: (valor: T) => ouvintes.forEach((ouvinte) => ouvinte(valor)),
    ouvir: (ouvinte: (valor: T) => void) => {
      ouvintes.add(ouvinte)
      return () => void ouvintes.delete(ouvinte)
    },
  }
}

export const mudancas = canal<void>()
export const falhas = canal<string>()

/** Para ações sem mensagem própria na tela. */
export function tentar(acao: Promise<unknown>): void {
  acao.catch(() => falhas.emitir('Não foi possível concluir. Verifique sua conexão e tente de novo.'))
}
