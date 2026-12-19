import { AxiosError, type AxiosInstance } from 'axios'

import type { ProblemDetails } from '@/types/api'

import { ApiError } from './apiError'
import { tokenStorage } from './tokenStorage'

type UnauthorizedHandler = () => void

let onSessionExpired: UnauthorizedHandler | null = null

/**
 * Registra o que fazer quando uma requisição autenticada recebe 401 (token expirado ou inválido).
 * Fica a cargo de quem conhece o roteador e a store de autenticação, para que a camada HTTP não
 * dependa deles.
 */
export function setSessionExpiredHandler(handler: UnauthorizedHandler): void {
  onSessionExpired = handler
}

function isProblemDetails(data: unknown): data is ProblemDetails {
  return typeof data === 'object' && data !== null && ('status' in data || 'title' in data)
}

export function installInterceptors(http: AxiosInstance): void {
  http.interceptors.request.use((config) => {
    const session = tokenStorage.read()

    if (session) {
      config.headers.Authorization = `Bearer ${session.accessToken}`
    }

    return config
  })

  http.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (!(error instanceof AxiosError)) {
        return Promise.reject(new ApiError(undefined, undefined))
      }

      const status = error.response?.status
      const data: unknown = error.response?.data
      const apiError = new ApiError(status, isProblemDetails(data) ? data : undefined)

      // 401 numa requisição que levava token = sessão expirada. Sem token (ex.: login com senha
      // errada), o 401 é só a resposta da operação e volta para quem chamou.
      const hadToken = Boolean(error.config?.headers?.Authorization)

      if (status === 401 && hadToken) {
        tokenStorage.clear()
        onSessionExpired?.()
      }

      return Promise.reject(apiError)
    },
  )
}
