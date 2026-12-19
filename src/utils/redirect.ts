import type { LocationQueryValue } from 'vue-router'

import { firstQueryValue } from './query'

/**
 * Aceita como destino pós-login apenas caminhos internos ("/projects", não "//site.com" nem
 * "https://..."), para que o parâmetro ?redirect não vire um redirecionamento aberto.
 */
export function safeRedirect(
  value: LocationQueryValue | LocationQueryValue[] | undefined,
): string | null {
  const path = firstQueryValue(value)

  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
    return null
  }

  return path
}
