import { api } from '@/services/api'
import type { Guid, ListTasksQuery, PagedResult, Task } from '@/types/api'

/** Endpoints de /projects/{projectId}/tasks: a tarefa só existe dentro do projeto. */
export const taskService = {
  /** GET /projects/{projectId}/tasks — paginado, com filtros por status, prioridade, busca e prazo. */
  async list(projectId: Guid, query: ListTasksQuery = {}): Promise<PagedResult<Task>> {
    const { data } = await api.get<PagedResult<Task>>(`/projects/${projectId}/tasks`, {
      params: query,
    })
    return data
  },
}
