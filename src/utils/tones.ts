import type { ProjectStatus, TaskPriority, TaskStatus } from '@/types/api'
import type { Tone } from '@/types/ui'

/** Cor de cada valor dos enums da API, usada por badges e seletores. */

export const projectStatusTones: Record<ProjectStatus, Tone> = {
  Active: 'success',
  Archived: 'neutral',
}

export const taskStatusTones: Record<TaskStatus, Tone> = {
  Todo: 'neutral',
  InProgress: 'accent',
  Done: 'success',
  Cancelled: 'danger',
}

export const taskPriorityTones: Record<TaskPriority, Tone> = {
  Low: 'info',
  Medium: 'warning',
  High: 'brand',
}
