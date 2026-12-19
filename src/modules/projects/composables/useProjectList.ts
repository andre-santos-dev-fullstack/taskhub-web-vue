import type { LocationQuery } from 'vue-router'

import { parsePage, useRouteListQuery } from '@/composables/useRouteListQuery'
import {
  PROJECT_STATUSES,
  type ListProjectsQuery,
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

function parse(query: LocationQuery): ProjectFilters {
  const status = firstQueryValue(query.status)
  const sort = firstQueryValue(query.sort)

  return {
    search: firstQueryValue(query.q) ?? '',
    status: PROJECT_STATUSES.includes(status as ProjectStatus) ? (status as ProjectStatus) : '',
    sort: sort && sort in PROJECT_SORTS ? (sort as ProjectSort) : 'recent',
    page: parsePage(query),
  }
}

/** Listagem de projetos com os filtros na URL: ?q=&status=&sort=&page=. */
export function useProjectList() {
  const list = useRouteListQuery<ProjectFilters, Project>({
    parse,
    serialize: (f) => ({
      q: f.search.trim() || undefined,
      status: f.status || undefined,
      sort: f.sort === 'recent' ? undefined : f.sort,
      page: f.page > 1 ? String(f.page) : undefined,
    }),
    fetch: (f) =>
      projectService.list({
        page: f.page,
        pageSize: PAGE_SIZE,
        search: f.search.trim() || undefined,
        status: f.status || undefined,
        sortBy: PROJECT_SORTS[f.sort].sortBy,
        sortDirection: PROJECT_SORTS[f.sort].sortDirection,
      }),
    errorMessage: 'Não foi possível carregar os projetos.',
  })

  return { ...list, pageSize: PAGE_SIZE }
}
