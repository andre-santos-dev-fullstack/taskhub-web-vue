import type { LocationQuery } from 'vue-router'

import { parsePage, useRouteListQuery } from '@/composables/useRouteListQuery'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type ListTasksQuery,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '@/types/api'
import { firstQueryValue } from '@/utils/query'

import { taskService } from '../services/taskService'

// Prioridade e status ordenam pelo significado na API (Alta antes de Média), não alfabeticamente;
// tarefas sem prazo ficam no fim ao ordenar por prazo.
export const TASK_SORTS = {
  recent: { label: 'Mais recentes', sortBy: 'CreatedAt', sortDirection: 'Desc' },
  due: { label: 'Prazo mais próximo', sortBy: 'DueDate', sortDirection: 'Asc' },
  priority: { label: 'Maior prioridade', sortBy: 'Priority', sortDirection: 'Desc' },
  status: { label: 'Status', sortBy: 'Status', sortDirection: 'Asc' },
  title: { label: 'Título (A–Z)', sortBy: 'Title', sortDirection: 'Asc' },
} as const satisfies Record<
  string,
  Pick<ListTasksQuery, 'sortBy' | 'sortDirection'> & { label: string }
>

export type TaskSort = keyof typeof TASK_SORTS

export interface TaskFilters {
  /** Obrigatório para listar: a API só lista tarefas dentro de um projeto. */
  project: string
  search: string
  status: TaskStatus | ''
  priority: TaskPriority | ''
  sort: TaskSort
  page: number
}

const PAGE_SIZE = 10

function parse(query: LocationQuery): TaskFilters {
  const status = firstQueryValue(query.status)
  const priority = firstQueryValue(query.priority)
  const sort = firstQueryValue(query.sort)

  return {
    project: firstQueryValue(query.project) ?? '',
    search: firstQueryValue(query.q) ?? '',
    status: TASK_STATUSES.includes(status as TaskStatus) ? (status as TaskStatus) : '',
    priority: TASK_PRIORITIES.includes(priority as TaskPriority) ? (priority as TaskPriority) : '',
    sort: sort && sort in TASK_SORTS ? (sort as TaskSort) : 'recent',
    page: parsePage(query),
  }
}

/** Tarefas de um projeto com os filtros na URL: ?project=&q=&status=&priority=&sort=&page=. */
export function useTaskList() {
  const list = useRouteListQuery<TaskFilters, Task>({
    parse,
    serialize: (f) => ({
      project: f.project || undefined,
      q: f.search.trim() || undefined,
      status: f.status || undefined,
      priority: f.priority || undefined,
      sort: f.sort === 'recent' ? undefined : f.sort,
      page: f.page > 1 ? String(f.page) : undefined,
    }),
    fetch: (f) =>
      taskService.list(f.project, {
        page: f.page,
        pageSize: PAGE_SIZE,
        search: f.search.trim() || undefined,
        status: f.status || undefined,
        priority: f.priority || undefined,
        sortBy: TASK_SORTS[f.sort].sortBy,
        sortDirection: TASK_SORTS[f.sort].sortDirection,
      }),
    errorMessage: 'Não foi possível carregar as tarefas.',
    ready: (f) => f.project !== '',
  })

  return { ...list, pageSize: PAGE_SIZE }
}
