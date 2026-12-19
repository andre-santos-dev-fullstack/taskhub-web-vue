import type { NavigationGuardWithThis } from 'vue-router'

import { useAuthStore } from '@/modules/auth/stores/authStore'

/**
 * Protege as rotas pela sessão. As flags vêm do `meta` dos layouts e valem para todas as rotas
 * filhas, porque o Vue Router mescla o `meta` de todos os registros correspondentes.
 */
export const authGuard: NavigationGuardWithThis<undefined> = async (to) => {
  const auth = useAuthStore()

  // Na primeira navegação, espera confirmar a sessão salva antes de decidir.
  await auth.restoreSession()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return {
      name: 'login',
      // O dashboard já é o destino padrão após o login; não precisa ir na URL.
      query: to.name === 'dashboard' ? {} : { redirect: to.fullPath },
      replace: true,
    }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'dashboard', replace: true }
  }
}
