import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router'

import { isApiError } from '@/services/apiError'
import type { PagedResult } from '@/types/api'
import { firstQueryValue } from '@/utils/query'

interface Options<F extends { page: number }, T> {
  /** Lê os filtros da URL, descartando valores fora do contrato da API. */
  parse: (query: LocationQuery) => F
  /** Escreve os filtros na URL; valores padrão devem virar `undefined` para sair dela. */
  serialize: (filters: F) => LocationQueryRaw
  fetch: (filters: F) => Promise<PagedResult<T>>
  errorMessage: string
  /** Sem isto, a lista não consulta a API (ex.: tarefas antes de haver projeto escolhido). */
  ready?: (filters: F) => boolean
}

/** Número de página válido (≥ 1) lido da URL. */
export function parsePage(query: LocationQuery): number {
  const page = Number(firstQueryValue(query.page))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

/**
 * Lista paginada da API com os filtros na URL: a página sobrevive a recarregar, volta como estava
 * ao retornar de outra tela pelo botão Voltar e pode ser compartilhada. Estado local de cada tela.
 */
export function useRouteListQuery<F extends { page: number }, T>(options: Options<F, T>) {
  const route = useRoute()
  const router = useRouter()

  const filters = computed(() => options.parse(route.query))
  const result = shallowRef<PagedResult<T> | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let requestId = 0

  async function load(): Promise<void> {
    const current = ++requestId
    const snapshot = filters.value

    if (options.ready && !options.ready(snapshot)) {
      result.value = null
      loading.value = false
      return
    }

    loading.value = true
    error.value = null

    try {
      const data = await options.fetch(snapshot)

      // Respostas fora de ordem (digitação rápida) não sobrescrevem a mais recente.
      if (current !== requestId) return

      // Página além do fim (ex.: excluiu o último item da última página): volta para a última.
      if (data.items.length === 0 && data.totalPages > 0 && snapshot.page > data.totalPages) {
        await setFilters({ page: data.totalPages } as Partial<F>)
        return
      }

      result.value = data
    } catch (err) {
      if (current !== requestId) return
      error.value = isApiError(err) ? err.message : options.errorMessage
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  /** Atualiza a URL; mudar qualquer filtro volta à página 1, a menos que a página venha junto. */
  async function setFilters(changes: Partial<F>): Promise<void> {
    const next = { ...filters.value, page: 1, ...changes }
    await router.replace({ query: options.serialize(next) })
  }

  // Recarrega quando os filtros mudam, mas só enquanto a rota é a da listagem: ao navegar para
  // outra tela, a URL muda antes de este componente sair, e isso não deve disparar busca.
  const listRouteName = route.name
  watch(
    () => (route.name === listRouteName ? JSON.stringify(filters.value) : null),
    (key) => {
      if (key !== null) void load()
    },
    { immediate: true },
  )

  return { filters, result, loading, error, load, setFilters }
}
