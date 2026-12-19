import { computed, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery } from 'vue-router'

import { isApiError } from '@/services/apiError'
import {
  PROJECT_STATUSES,
  type ListProjectsQuery,
  type PagedResult,
  type Project,
  type ProjectStatus,
} from '@/types/api'
import { firstQueryValue } from '@/utils/query'

import { projectService } from '../services/projectService'

export const PROJECT_SORTS = {
  recent: { label: 'Mais recentes', sortBy: 'CreatedAt', sortDirection: 'Desc' },
  updated: { label: 'Atualizados recentemente', sortBy: 'UpdatedAt', sortDirection: 'Desc' },
  name: { label: 'Nome (A–Z)', sortBy: 'Name', sortDirection: 'Asc' },
} as const satisfies Record<
  string,
  Pick<ListProjectsQuery, 'sortBy' | 'sortDirection'> & { label: string }
>

export type ProjectSort = keyof typeof PROJECT_SORTS

export interface ProjectFilters {
  search: string
  status: ProjectStatus | ''
  sort: ProjectSort
  page: number
}

const PAGE_SIZE = 10

/** Lê os filtros da URL, descartando valores fora do contrato da API. */
function parseFilters(query: LocationQuery): ProjectFilters {
  const status = firstQueryValue(query.status)
  const sort = firstQueryValue(query.sort)
  const page = Number(firstQueryValue(query.page))

  return {
    search: firstQueryValue(query.q) ?? '',
    status: PROJECT_STATUSES.includes(status as ProjectStatus) ? (status as ProjectStatus) : '',
    sort: sort && sort in PROJECT_SORTS ? (sort as ProjectSort) : 'recent',
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  }
}

/**
 * Listagem de projetos com os filtros na URL (?q=&status=&sort=&page=): a página sobrevive a
 * recarregar, ao botão Voltar e pode ser compartilhada. Estado local da tela, por isso composable.
 */
export function useProjectList() {
  const route = useRoute()
  const router = useRouter()

  const filters = computed(() => parseFilters(route.query))
  const result = shallowRef<PagedResult<Project> | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  let requestId = 0

  async function load(): Promise<void> {
    const current = ++requestId
    const { search, status, sort, page } = filters.value
    const { sortBy, sortDirection } = PROJECT_SORTS[sort]

    loading.value = true
    error.value = null

    try {
      const data = await projectService.list({
        page,
        pageSize: PAGE_SIZE,
        search: search.trim() || undefined,
        status: status || undefined,
        sortBy,
        sortDirection,
      })

      // Respostas fora de ordem (digitação rápida) não sobrescrevem a mais recente.
      if (current !== requestId) return

      // Página além do fim (ex.: excluiu o último item da última página): volta para a última.
      if (data.items.length === 0 && data.totalPages > 0 && page > data.totalPages) {
        await setFilters({ page: data.totalPages })
        return
      }

      result.value = data
    } catch (err) {
      if (current !== requestId) return
      error.value = isApiError(err) ? err.message : 'Não foi possível carregar os projetos.'
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  /** Atualiza a URL; mudar filtro volta à página 1. Valores padrão saem da URL. */
  async function setFilters(changes: Partial<ProjectFilters>): Promise<void> {
    const next = { ...filters.value, page: 1, ...changes }

    await router.replace({
      query: {
        q: next.search.trim() || undefined,
        status: next.status || undefined,
        sort: next.sort === 'recent' ? undefined : next.sort,
        page: next.page > 1 ? String(next.page) : undefined,
      },
    })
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

  return { filters, result, loading, error, load, setFilters, pageSize: PAGE_SIZE }
}
