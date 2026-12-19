import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

import { fetchAllPages } from '@/services/pagination'
import type { Project } from '@/types/api'

import { projectService } from '../services/projectService'

/**
 * Lista completa de projetos do usuário, compartilhada entre telas: o filtro e o formulário de
 * tarefas a usam como opções. A listagem paginada da tela de projetos não passa por aqui; ela
 * consulta a API com os filtros da URL.
 *
 * Quem cria, edita ou exclui um projeto chama `invalidate()`, e a próxima leitura busca de novo.
 */
export const useProjectStore = defineStore('projects', () => {
  const projects = shallowRef<Project[]>([])
  const loaded = ref(false)
  let pending: Promise<void> | null = null

  /** Ordenados por atualização mais recente; projetos ativos são os que recebem tarefas. */
  const activeProjects = computed(() => projects.value.filter((p) => p.status === 'Active'))

  function byId(id: string): Project | undefined {
    return projects.value.find((project) => project.id === id)
  }

  // Cada invalidação ou reset abre uma nova geração; uma busca iniciada numa geração anterior
  // (ex.: em voo durante o logout) é descartada ao terminar, em vez de gravar dados velhos.
  let generation = 0

  /** Carrega uma vez e reaproveita; chamadas simultâneas compartilham a mesma requisição. */
  function ensureLoaded(): Promise<void> {
    if (loaded.value) return Promise.resolve()
    if (pending) return pending

    const started = generation
    const request = fetchAllPages((page, pageSize) =>
      projectService.list({ page, pageSize, sortBy: 'UpdatedAt', sortDirection: 'Desc' }),
    )
      .then((items) => {
        if (started !== generation) return
        projects.value = items
        loaded.value = true
      })
      .finally(() => {
        if (pending === request) pending = null
      })

    pending = request
    return request
  }

  function invalidate(): void {
    generation++
    pending = null
    loaded.value = false
  }

  /** Ao sair da conta, nada do usuário anterior fica em memória. */
  function $reset(): void {
    invalidate()
    projects.value = []
  }

  return { projects, activeProjects, loaded, byId, ensureLoaded, invalidate, $reset }
})
