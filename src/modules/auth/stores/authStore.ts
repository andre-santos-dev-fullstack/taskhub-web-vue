import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { isApiError } from '@/services/apiError'
import { tokenStorage } from '@/services/tokenStorage'
import { useToastStore } from '@/stores/toast'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/types/api'

import { authService } from '../services/authService'

/**
 * Sessão do usuário: token, dados do usuário e o ciclo login → uso → expiração → logout.
 *
 * Não conhece o roteador. Quem monta a aplicação registra, via `onSessionExpired`, o que fazer
 * quando a sessão cai (levar ao login), o que evita dependência circular store ↔ router.
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const expiresAt = ref<string | null>(null)

  const isAuthenticated = computed(() => user.value !== null)

  let restorePromise: Promise<void> | null = null
  let expiryTimer: ReturnType<typeof setTimeout> | undefined
  let afterExpire: (() => void) | null = null

  function startSession(auth: AuthResponse): void {
    tokenStorage.save({ accessToken: auth.accessToken, expiresAt: auth.expiresAt })
    user.value = auth.user
    expiresAt.value = auth.expiresAt
    scheduleExpiry(auth.expiresAt)
  }

  // Sem refresh token: ao vencer o JWT, a sessão termina e o usuário entra de novo.
  function scheduleExpiry(isoDate: string): void {
    clearTimeout(expiryTimer)
    const remaining = Date.parse(isoDate) - Date.now()
    expiryTimer = setTimeout(expireSession, Math.max(remaining, 0))
  }

  function clearSession(): void {
    clearTimeout(expiryTimer)
    tokenStorage.clear()
    user.value = null
    expiresAt.value = null
  }

  async function login(credentials: LoginRequest): Promise<void> {
    startSession(await authService.login(credentials))
  }

  /** Só cadastra: a API não devolve token no cadastro, e o login é um passo separado. */
  function register(data: RegisterRequest): Promise<User> {
    return authService.register(data)
  }

  function logout(): void {
    clearSession()
  }

  /** Atualiza os dados do usuário da sessão (ex.: após editar o perfil), sem mexer no token. */
  function setUser(updated: User): void {
    if (user.value?.id === updated.id) user.value = updated
  }

  /**
   * Recupera a sessão salva no sessionStorage, confirmando-a em GET /auth/me. Roda uma única vez
   * por carga da página; chamadas seguintes reaproveitam a mesma promessa.
   */
  function restoreSession(): Promise<void> {
    restorePromise ??= (async () => {
      const stored = tokenStorage.read()
      if (!stored) return

      try {
        user.value = await authService.me()
        expiresAt.value = stored.expiresAt
        scheduleExpiry(stored.expiresAt)
      } catch (error) {
        // Token recusado ou usuário removido: a sessão salva não vale mais.
        if (isApiError(error) && (error.kind === 'unauthorized' || error.kind === 'notFound')) {
          clearSession()
          return
        }
        // API fora do ar: mantém o token para uma próxima tentativa, mas sem usuário a aplicação
        // trata como não autenticado e leva ao login.
        user.value = null
      }
    })()

    return restorePromise
  }

  /** Chamado quando o JWT vence ou quando a API responde 401 a uma requisição autenticada. */
  function expireSession(): void {
    // Várias requisições podem receber 401 ao mesmo tempo; só a primeira avisa e redireciona.
    if (!isAuthenticated.value) {
      clearSession()
      return
    }

    clearSession()
    useToastStore().warning('Sua sessão expirou. Entre novamente para continuar.')
    afterExpire?.()
  }

  function onSessionExpired(callback: () => void): void {
    afterExpire = callback
  }

  return {
    user,
    expiresAt,
    isAuthenticated,
    login,
    register,
    logout,
    setUser,
    restoreSession,
    expireSession,
    onSessionExpired,
  }
})
