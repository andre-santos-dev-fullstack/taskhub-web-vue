import type { ProblemDetails } from '@/types/api'

export type ApiErrorKind =
  | 'network'
  | 'validation'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'conflict'
  | 'server'
  | 'unknown'

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  network: 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.',
  validation: 'Alguns campos são inválidos.',
  unauthorized: 'Sua sessão expirou. Entre novamente.',
  forbidden: 'Você não tem permissão para acessar este recurso.',
  notFound: 'Recurso não encontrado.',
  conflict: 'A operação conflita com o estado atual do recurso.',
  server: 'Erro interno na API. Tente novamente em instantes.',
  unknown: 'Ocorreu um erro inesperado.',
}

function kindFromStatus(status: number | undefined): ApiErrorKind {
  // 502/503/504 vêm de proxy ou gateway à frente da API: ela não respondeu, não falhou por dentro.
  if (status === undefined || status === 502 || status === 503 || status === 504) return 'network'
  if (status === 400) return 'validation'
  if (status === 401) return 'unauthorized'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'notFound'
  if (status === 409) return 'conflict'
  if (status >= 500) return 'server'
  return 'unknown'
}

/**
 * Erro único que a aplicação recebe de qualquer chamada HTTP. Componentes e stores tratam este
 * tipo, nunca o AxiosError, e decidem pelo `kind` ou pelo `code` estável, não pelo texto.
 */
export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status: number | undefined
  readonly code: string | undefined
  readonly traceId: string | undefined
  /** Erros por campo (camelCase), quando a API devolve validação. */
  readonly fieldErrors: Readonly<Record<string, string[]>>

  constructor(status: number | undefined, problem: ProblemDetails | undefined) {
    const kind = kindFromStatus(status)

    // Em 500 a API devolve texto genérico; a mensagem padrão é mais útil ao usuário.
    const message = (kind !== 'server' && problem?.detail) || DEFAULT_MESSAGES[kind]

    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
    this.code = problem?.code
    this.traceId = problem?.traceId
    this.fieldErrors = problem?.errors ?? {}
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
