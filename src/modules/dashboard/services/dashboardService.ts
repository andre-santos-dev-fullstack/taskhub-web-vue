import { projectService } from '@/modules/projects/services/projectService'
import { taskService } from '@/modules/tasks/services/taskService'
import { isOpen, isOverdue } from '@/modules/tasks/utils/taskRules'
import { fetchAllPages } from '@/services/pagination'
import type { Project, Task } from '@/types/api'
import { mapWithConcurrency } from '@/utils/async'

export interface DashboardStats {
  totalProjects: number
  totalTasks: number
  pendingTasks: number
  completedTasks: number
  overdueTasks: number
}

export interface RecentTask extends Task {
  projectName: string
}

export interface DashboardData {
  stats: DashboardStats
  recentProjects: Project[]
  recentTasks: RecentTask[]
}

const RECENT_LIMIT = 5
const CONCURRENT_REQUESTS = 4

const byUpdatedAtDesc = (a: { updatedAt: string }, b: { updatedAt: string }) =>
  Date.parse(b.updatedAt) - Date.parse(a.updatedAt)

/**
 * Indicadores calculados a partir das listagens reais. Função pura: recebe os dados e o instante
 * de referência, o que a torna previsível e fácil de testar.
 */
export function computeDashboard(projects: Project[], tasks: Task[], now: Date): DashboardData {
  const projectNames = new Map(projects.map((project) => [project.id, project.name]))

  return {
    stats: {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      pendingTasks: tasks.filter(isOpen).length,
      completedTasks: tasks.filter((task) => task.status === 'Done').length,
      overdueTasks: tasks.filter((task) => isOverdue(task, now)).length,
    },
    recentProjects: [...projects].sort(byUpdatedAtDesc).slice(0, RECENT_LIMIT),
    recentTasks: [...tasks]
      .sort(byUpdatedAtDesc)
      .slice(0, RECENT_LIMIT)
      .map((task) => ({ ...task, projectName: projectNames.get(task.projectId) ?? '' })),
  }
}

/**
 * A API não tem endpoint de resumo nem listagem global de tarefas: as tarefas são buscadas
 * projeto a projeto (com limite de requisições simultâneas) e os indicadores, calculados aqui.
 * O custo cresce com o número de projetos; para volumes grandes, o caminho certo seria um
 * endpoint de resumo na API.
 */
export const dashboardService = {
  async load(now: Date = new Date()): Promise<DashboardData> {
    const projects = await fetchAllPages((page, pageSize) =>
      projectService.list({ page, pageSize }),
    )

    const tasksByProject = await mapWithConcurrency(projects, CONCURRENT_REQUESTS, (project) =>
      fetchAllPages((page, pageSize) => taskService.list(project.id, { page, pageSize })),
    )

    return computeDashboard(projects, tasksByProject.flat(), now)
  },
}
