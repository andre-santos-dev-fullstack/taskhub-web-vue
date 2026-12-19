import { ref, shallowRef } from 'vue'

import { isApiError } from '@/services/apiError'

import { dashboardService, type DashboardData } from '../services/dashboardService'

/**
 * Estado do dashboard: local à tela, por isso composable e não store. Nenhuma outra tela lê
 * esses indicadores.
 */
export function useDashboard() {
  const data = shallowRef<DashboardData | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      data.value = await dashboardService.load()
    } catch (err) {
      // 401 já é tratado pelo interceptor (sessão expirada); aqui só a mensagem da tela.
      error.value = isApiError(err) ? err.message : 'Não foi possível carregar o painel.'
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, load }
}
