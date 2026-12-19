import { api } from '@/services/api'
import type { ListProjectsQuery, PagedResult, Project } from '@/types/api'

/** Endpoints de /projects da TaskHub API. Usuário comum vê só os próprios; Admin vê todos. */
export const projectService = {
  /** GET /projects — paginado (pageSize até 100), com filtro por status e busca no nome. */
  async list(query: ListProjectsQuery = {}): Promise<PagedResult<Project>> {
    const { data } = await api.get<PagedResult<Project>>('/projects', { params: query })
    return data
  },
}
