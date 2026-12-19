/**
 * Persistência do access token no sessionStorage.
 *
 * Escolha consciente para um projeto de portfólio, com riscos conhecidos:
 * - Qualquer script que rode na página (XSS, dependência comprometida) consegue ler o token.
 *   Um cookie HttpOnly emitido pela API evitaria isso, mas a TaskHub API devolve o token no corpo.
 * - Comparado ao localStorage, o sessionStorage reduz a janela de exposição: o token some ao
 *   fechar a aba e não é compartilhado entre abas.
 * - Não há refresh token: quando o JWT expira, o usuário entra de novo.
 *
 * Detalhes em docs/architecture.md.
 */
const TOKEN_KEY = 'taskhub.accessToken'
const EXPIRES_AT_KEY = 'taskhub.expiresAt'

export interface StoredSession {
  accessToken: string
  expiresAt: string
}

// Navegação privada ou armazenamento bloqueado podem lançar exceção ao acessar o storage.
function storage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export const tokenStorage = {
  save(session: StoredSession): void {
    const store = storage()
    store?.setItem(TOKEN_KEY, session.accessToken)
    store?.setItem(EXPIRES_AT_KEY, session.expiresAt)
  },

  /** Devolve a sessão salva, ou null se não houver ou se o token já expirou. */
  read(): StoredSession | null {
    const store = storage()
    const accessToken = store?.getItem(TOKEN_KEY)
    const expiresAt = store?.getItem(EXPIRES_AT_KEY)

    if (!accessToken || !expiresAt) {
      return null
    }

    if (Number.isNaN(Date.parse(expiresAt)) || Date.parse(expiresAt) <= Date.now()) {
      this.clear()
      return null
    }

    return { accessToken, expiresAt }
  },

  clear(): void {
    const store = storage()
    store?.removeItem(TOKEN_KEY)
    store?.removeItem(EXPIRES_AT_KEY)
  },
}
