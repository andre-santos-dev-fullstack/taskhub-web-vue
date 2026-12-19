<script setup lang="ts">
import {
  CircleAlert,
  CircleCheck,
  Clock,
  FolderKanban,
  FolderPlus,
  ListTodo,
  RefreshCw,
} from '@lucide/vue'
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import AppStatusBadge from '@/components/common/AppStatusBadge.vue'
import { useAuthStore } from '@/modules/auth/stores/authStore'
import { isOverdue } from '@/modules/tasks/utils/taskRules'
import { formatDate, formatRelative } from '@/utils/format'

import DashboardPanel from '../components/DashboardPanel.vue'
import StatCard from '../components/StatCard.vue'
import { useDashboard } from '../composables/useDashboard'

const auth = useAuthStore()
const { data, loading, error, load } = useDashboard()

const firstName = computed(() => auth.user?.name.trim().split(/\s+/)[0] ?? '')

const statCards = computed(() => {
  const stats = data.value?.stats
  if (!stats) return []

  return [
    { label: 'Projetos', value: stats.totalProjects, icon: FolderKanban, tone: 'brand' },
    { label: 'Tarefas', value: stats.totalTasks, icon: ListTodo, tone: 'accent' },
    { label: 'Pendentes', value: stats.pendingTasks, icon: Clock, tone: 'warning' },
    { label: 'Concluídas', value: stats.completedTasks, icon: CircleCheck, tone: 'success' },
    { label: 'Atrasadas', value: stats.overdueTasks, icon: CircleAlert, tone: 'danger' },
  ] as const
})

onMounted(load)
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="mb-1">Olá, {{ firstName }}</h1>
        <!-- A API mostra a um Admin os projetos de todos os usuários; os números refletem isso. -->
        <p class="text-body-secondary mb-0">
          {{
            auth.user?.role === 'Admin'
              ? 'Visão geral dos projetos e tarefas de todos os usuários.'
              : 'Visão geral dos seus projetos e tarefas.'
          }}
        </p>
      </div>
      <AppButton v-if="data" variant="light" :icon="RefreshCw" :loading="loading" @click="load">
        Atualizar
      </AppButton>
    </header>

    <div v-if="!data && loading" class="card">
      <AppLoading label="Carregando o painel…" />
    </div>

    <div v-else-if="!data && error" class="card">
      <AppEmptyState
        :icon="CircleAlert"
        title="Não foi possível carregar o painel"
        :description="error"
      >
        <AppButton :icon="RefreshCw" @click="load">Tentar novamente</AppButton>
      </AppEmptyState>
    </div>

    <template v-else-if="data">
      <div v-if="error" class="alert alert-warning py-2" role="alert">
        Não foi possível atualizar: {{ error }} Os números abaixo são da última carga.
      </div>

      <div class="row row-cols-1 row-cols-sm-2 row-cols-xl-5 g-3 mb-4">
        <div v-for="card in statCards" :key="card.label" class="col">
          <StatCard v-bind="card" />
        </div>
      </div>

      <div class="row g-3">
        <div class="col-12 col-xl-5">
          <DashboardPanel
            title="Projetos recentes"
            :link-to="{ name: 'projects' }"
            link-label="Ver todos"
          >
            <ul v-if="data.recentProjects.length" class="list-unstyled mb-0 recent-list">
              <li v-for="project in data.recentProjects" :key="project.id" class="recent-item">
                <div class="recent-item__main">
                  <RouterLink
                    :to="{ name: 'project-detail', params: { id: project.id } }"
                    class="recent-item__title"
                  >
                    {{ project.name }}
                  </RouterLink>
                  <p class="recent-item__meta">
                    Atualizado {{ formatRelative(project.updatedAt) }}
                  </p>
                </div>
                <AppStatusBadge kind="project" :value="project.status" />
              </li>
            </ul>
            <AppEmptyState
              v-else
              :icon="FolderPlus"
              title="Nenhum projeto ainda"
              description="Crie o primeiro projeto para começar a organizar suas tarefas."
            >
              <RouterLink :to="{ name: 'projects' }" class="btn btn-primary btn-sm">
                Ir para projetos
              </RouterLink>
            </AppEmptyState>
          </DashboardPanel>
        </div>

        <div class="col-12 col-xl-7">
          <DashboardPanel
            title="Tarefas recentes"
            :link-to="{ name: 'tasks' }"
            link-label="Ver todas"
          >
            <ul v-if="data.recentTasks.length" class="list-unstyled mb-0 recent-list">
              <li v-for="task in data.recentTasks" :key="task.id" class="recent-item">
                <div class="recent-item__main">
                  <RouterLink
                    :to="{ name: 'tasks', query: { project: task.projectId } }"
                    class="recent-item__title"
                  >
                    {{ task.title }}
                  </RouterLink>
                  <p class="recent-item__meta">
                    {{ task.projectName }}
                    <template v-if="task.dueDate">
                      ·
                      <span :class="{ 'text-danger fw-medium': isOverdue(task) }">
                        {{ isOverdue(task) ? 'Venceu em' : 'Prazo' }} {{ formatDate(task.dueDate) }}
                      </span>
                    </template>
                  </p>
                </div>
                <div class="recent-item__badges">
                  <AppStatusBadge kind="priority" :value="task.priority" />
                  <AppStatusBadge kind="task" :value="task.status" />
                </div>
              </li>
            </ul>
            <AppEmptyState
              v-else
              :icon="ListTodo"
              title="Nenhuma tarefa ainda"
              description="As tarefas criadas nos seus projetos aparecem aqui."
            />
          </DashboardPanel>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

.recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: $space-3;
  padding: $space-3 $space-5;

  & + & {
    border-top: $border-width solid $color-border;
  }
}

.recent-item__main {
  min-width: 0;
}

.recent-item__title {
  display: block;
  overflow: hidden;
  font-weight: $font-weight-medium;
  color: $color-text;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    color: $color-primary;
  }
}

.recent-item__meta {
  margin: 0;
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.recent-item__badges {
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: $space-1;

  @include media-down(sm) {
    flex-direction: column;
    align-items: flex-end;
  }
}
</style>
