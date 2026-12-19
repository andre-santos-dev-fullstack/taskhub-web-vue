import type { Task, TaskStatus } from '@/types/api'

/** Status de tarefa ainda em aberto: entram em "pendentes" e podem ficar atrasadas. */
export const OPEN_TASK_STATUSES: readonly TaskStatus[] = ['Todo', 'InProgress']

export function isOpen(task: Pick<Task, 'status'>): boolean {
  return OPEN_TASK_STATUSES.includes(task.status)
}

/** Concluída ou cancelada: a API recusa edição e troca de prioridade até a tarefa ser reaberta. */
export function isClosed(task: Pick<Task, 'status'>): boolean {
  return !isOpen(task)
}

/**
 * Atrasada: em aberto e com prazo já vencido. A API não expõe esse indicador; ele é derivado
 * do prazo e do status, com a mesma noção de "em aberto" do cálculo de urgência da API, que zera
 * tarefas concluídas ou canceladas.
 */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, now: Date = new Date()): boolean {
  return isOpen(task) && task.dueDate !== null && new Date(task.dueDate).getTime() < now.getTime()
}

/**
 * Máquina de estados da tarefa, espelhada de TaskStatusTransitions (TaskHub.Domain). A interface
 * só oferece estes destinos; a API continua recusando (409) qualquer outro.
 */
export const STATUS_TRANSITIONS: Readonly<Record<TaskStatus, readonly TaskStatus[]>> = {
  Todo: ['InProgress', 'Cancelled'],
  InProgress: ['Todo', 'Done', 'Cancelled'],
  Done: ['InProgress'], // reabrir
  Cancelled: ['Todo'], // restaurar
}
