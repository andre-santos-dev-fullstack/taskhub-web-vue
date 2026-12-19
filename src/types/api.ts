/**
 * Contratos da TaskHub API .NET (v1), espelhando os DTOs de TaskHub.Application.
 * JSON em camelCase, enums pelo nome e datas em ISO 8601 (DateTimeOffset).
 */

/** Data e hora em ISO 8601, como serializadas pelo System.Text.Json (ex.: 2026-12-19T12:00:00+00:00). */
export type IsoDateTime = string

/** UUID v7 gerado pelo domínio. */
export type Guid = string

// Enums: arrays constantes servem para popular selects e validar valores; os tipos derivam deles.

export const USER_ROLES = ['User', 'Admin'] as const
export type UserRole = (typeof USER_ROLES)[number]

export const PROJECT_STATUSES = ['Active', 'Archived'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const TASK_STATUSES = ['Todo', 'InProgress', 'Done', 'Cancelled'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_PRIORITIES = ['Low', 'Medium', 'High'] as const
export type TaskPriority = (typeof TASK_PRIORITIES)[number]

export type SortDirection = 'Asc' | 'Desc'
export type ProjectSortField = 'CreatedAt' | 'UpdatedAt' | 'Name'
export type TaskSortField = 'CreatedAt' | 'DueDate' | 'Priority' | 'Title' | 'Status'

// Paginação

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
}

export interface PageQuery {
  /** ≥ 1. Padrão da API: 1. */
  page?: number
  /** 1 a 100. Padrão da API: 20. */
  pageSize?: number
}

// Usuários e autenticação

export interface User {
  id: Guid
  name: string
  email: string
  role: UserRole
  isActive: boolean
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  /** Sempre "Bearer". */
  tokenType: string
  expiresAt: IsoDateTime
  user: User
}

/** O e-mail não é alterável: é a identidade de login. */
export interface UpdateProfileRequest {
  name: string
}

// Projetos

export interface Project {
  id: Guid
  name: string
  description: string | null
  ownerId: Guid
  status: ProjectStatus
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface CreateProjectRequest {
  name: string
  description: string | null
}

/** Substituição completa dos campos editáveis (PUT). */
export interface UpdateProjectRequest {
  name: string
  description: string | null
  status: ProjectStatus
}

export interface ListProjectsQuery extends PageQuery {
  status?: ProjectStatus
  /** Trecho do nome, sem diferenciar maiúsculas. */
  search?: string
  sortBy?: ProjectSortField
  sortDirection?: SortDirection
}

// Tarefas (recurso aninhado em /projects/{projectId}/tasks)

export interface Task {
  id: Guid
  projectId: Guid
  title: string
  description: string | null
  priority: TaskPriority
  status: TaskStatus
  dueDate: IsoDateTime | null
  /** Calculado na leitura pela estratégia da prioridade; 0 para concluídas e canceladas. */
  urgencyScore: number
  createdAt: IsoDateTime
  updatedAt: IsoDateTime
}

export interface CreateTaskRequest {
  title: string
  description: string | null
  /** Opcional; a API assume Medium. */
  priority?: TaskPriority
  /** Opcional; não pode estar no passado. */
  dueDate?: IsoDateTime | null
}

/** Substitui título, descrição e prazo. Status e prioridade têm endpoints próprios. */
export interface UpdateTaskRequest {
  title: string
  description: string | null
  dueDate: IsoDateTime | null
}

export interface ChangeTaskStatusRequest {
  status: TaskStatus
}

export interface ChangeTaskPriorityRequest {
  priority: TaskPriority
}

export interface ListTasksQuery extends PageQuery {
  status?: TaskStatus
  priority?: TaskPriority
  /** Trecho do título, sem diferenciar maiúsculas. */
  search?: string
  /** Só tarefas com prazo até este instante, inclusive. */
  dueBefore?: IsoDateTime
  sortBy?: TaskSortField
  sortDirection?: SortDirection
}

// Erros (RFC 9457 + extensões da API)

/** Corpo de erro da API: ProblemDetails com `code` estável e `traceId`. */
export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  instance?: string
  /** Identificador estável (ex.: task.invalid_status_transition). Ausente em conflitos de concorrência. */
  code?: string
  traceId?: string
  /** Presente em erros de validação, com as chaves em camelCase. */
  errors?: Record<string, string[]>
}
