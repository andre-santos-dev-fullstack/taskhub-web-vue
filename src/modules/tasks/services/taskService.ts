import { api } from '@/services/api'
import type {
  CreateTaskRequest,
  Guid,
  ListTasksQuery,
  PagedResult,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskRequest,
} from '@/types/api'

const tasksUrl = (projectId: Guid) => `/projects/${projectId}/tasks`

/**
 * Endpoints de /projects/{projectId}/tasks: a tarefa só existe dentro do projeto, e é pelo
 * projeto que a API verifica a permissão. Toda operação leva projectId + taskId.
 */
export const taskService = {
  /** GET — paginado, com filtros por status, prioridade, busca no título e prazo. */
  async list(projectId: Guid, query: ListTasksQuery = {}): Promise<PagedResult<Task>> {
    const { data } = await api.get<PagedResult<Task>>(tasksUrl(projectId), { params: query })
    return data
  },

  /** POST — 409 business_rule.violation se o projeto estiver arquivado. */
  async create(projectId: Guid, request: CreateTaskRequest): Promise<Task> {
    const { data } = await api.post<Task>(tasksUrl(projectId), request)
    return data
  },

  /** PUT — título, descrição e prazo; tarefa concluída ou cancelada responde 409. */
  async update(projectId: Guid, taskId: Guid, request: UpdateTaskRequest): Promise<Task> {
    const { data } = await api.put<Task>(`${tasksUrl(projectId)}/${taskId}`, request)
    return data
  },

  /** PATCH .../status — transição fora da máquina de estados responde 409. */
  async changeStatus(projectId: Guid, taskId: Guid, status: TaskStatus): Promise<Task> {
    const { data } = await api.patch<Task>(`${tasksUrl(projectId)}/${taskId}/status`, { status })
    return data
  },

  /** PATCH .../priority — a resposta traz o urgencyScore recalculado. */
  async changePriority(projectId: Guid, taskId: Guid, priority: TaskPriority): Promise<Task> {
    const { data } = await api.patch<Task>(`${tasksUrl(projectId)}/${taskId}/priority`, {
      priority,
    })
    return data
  },

  /** DELETE — exclusão lógica. */
  async remove(projectId: Guid, taskId: Guid): Promise<void> {
    await api.delete(`${tasksUrl(projectId)}/${taskId}`)
  },
}
