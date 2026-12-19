import type { ProjectStatus, TaskPriority, TaskStatus, UserRole } from '@/types/api'

/** Rótulos em português dos enums da API, usados em badges, selects e filtros. */

/**
 * Regra de projeto arquivado (Project.EnsureCanReceiveTasks na API), num só lugar: se a regra
 * mudar, nenhuma tela fica com uma cópia antiga do texto.
 */
export const ARCHIVED_PROJECT_RULE =
  'Projeto arquivado continua consultável, mas não recebe novas tarefas.'

export const userRoleLabels: Record<UserRole, string> = {
  User: 'Usuário',
  Admin: 'Administrador',
}

export const projectStatusLabels: Record<ProjectStatus, string> = {
  Active: 'Ativo',
  Archived: 'Arquivado',
}

export const taskStatusLabels: Record<TaskStatus, string> = {
  Todo: 'A fazer',
  InProgress: 'Em andamento',
  Done: 'Concluída',
  Cancelled: 'Cancelada',
}

export const taskPriorityLabels: Record<TaskPriority, string> = {
  Low: 'Baixa',
  Medium: 'Média',
  High: 'Alta',
}
