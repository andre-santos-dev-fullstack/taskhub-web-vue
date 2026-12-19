import type { Task, TaskStatus } from '@/types/api'

/** Status de tarefa ainda em aberto: entram em "pendentes" e podem ficar atrasadas. */
export const OPEN_TASK_STATUSES: readonly TaskStatus[] = ['Todo', 'InProgress']

export function isOpen(task: Pick<Task, 'status'>): boolean {
  return OPEN_TASK_STATUSES.includes(task.status)
}

/**
 * Atrasada: em aberto e com prazo já vencido. A API não expõe esse indicador; ele é derivado
 * do prazo e do status, com a mesma noção de "em aberto" do cálculo de urgência da API, que zera
 * tarefas concluídas ou canceladas.
 */
export function isOverdue(task: Pick<Task, 'status' | 'dueDate'>, now: Date = new Date()): boolean {
  return isOpen(task) && task.dueDate !== null && new Date(task.dueDate).getTime() < now.getTime()
}
