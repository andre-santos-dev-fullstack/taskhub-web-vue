import { api } from '@/services/api'
import type {
  CreateProjectRequest,
  Guid,
  ListProjectsQuery,
  PagedResult,
  Project,
  UpdateProjectRequest,
} from '@/types/api'

/** Endpoints de /projects da TaskHub API. Usuário comum vê só os próprios; Admin vê todos. */
export const projectService = {
  /** GET /projects — paginado (pageSize até 100), com filtro por status, busca e ordenação. */
  async list(query: ListProjectsQuery = {}): Promise<PagedResult<Project>> {
    const { data } = await api.get<PagedResult<Project>>('/projects', { params: query })
    return data
  },

  /** GET /projects/{id} — 403 project.forbidden, 404 project.not_found. */
  async getById(id: Guid): Promise<Project> {
    const { data } = await api.get<Project>(`/projects/${id}`)
    return data
  },

  /** POST /projects — o dono é sempre o usuário do token; nasce com status Active. */
  async create(request: CreateProjectRequest): Promise<Project> {
    const { data } = await api.post<Project>('/projects', request)
    return data
  },

  /** PUT /projects/{id} — substituição completa de nome, descrição e status. */
  async update(id: Guid, request: UpdateProjectRequest): Promise<Project> {
    const { data } = await api.put<Project>(`/projects/${id}`, request)
    return data
  },

  /** DELETE /projects/{id} — exclusão lógica; o projeto e suas tarefas deixam de ser acessíveis. */
  async remove(id: Guid): Promise<void> {
    await api.delete(`/projects/${id}`)
  },
}
