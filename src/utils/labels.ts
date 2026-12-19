import type { ProjectStatus, TaskPriority, TaskStatus } from '@/types/api'

/** Rótulos em português dos enums da API, usados em badges, selects e filtros. */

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
