<script setup lang="ts">
import {
  CircleAlert,
  FolderPlus,
  ListPlus,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
  Trash2,
} from '@lucide/vue'
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import AppDataTable from '@/components/common/AppDataTable.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import AppPagination from '@/components/common/AppPagination.vue'
import SearchInput from '@/components/forms/SearchInput.vue'
import { limits } from '@/config/limits'
import { useProjectStore } from '@/modules/projects/stores/projectStore'
import { isApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '@/types/api'
import type { TableColumn } from '@/types/ui'
import { formatDateTime } from '@/utils/format'
import { ARCHIVED_PROJECT_RULE, taskPriorityLabels, taskStatusLabels } from '@/utils/labels'
import { taskPriorityTones, taskStatusTones } from '@/utils/tones'

import TaskDeleteDialog from '../components/TaskDeleteDialog.vue'
import TaskFormModal from '../components/TaskFormModal.vue'
import TaskInlineSelect from '../components/TaskInlineSelect.vue'
import { TASK_SORTS, useTaskList, type TaskSort } from '../composables/useTaskList'
import { taskService } from '../services/taskService'
import { STATUS_TRANSITIONS, isClosed, isOverdue } from '../utils/taskRules'

const toast = useToastStore()
const projectStore = useProjectStore()
const { filters, result, loading, error, load, setFilters, pageSize } = useTaskList()

const columns: TableColumn[] = [
  { key: 'title', label: 'Tarefa' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Prioridade' },
  { key: 'dueDate', label: 'Prazo', class: 'd-none d-md-table-cell' },
  { key: 'actions', label: 'Ações', class: 'text-end', srOnly: true },
]

const sortOptions = Object.entries(TASK_SORTS) as [TaskSort, { label: string }][]
const priorityOptions = TASK_PRIORITIES.map((value) => ({
  value,
  label: taskPriorityLabels[value],
}))

// ─── Projeto ────────────────────────────────────────────────────────────────
// A API só lista tarefas dentro de um projeto, então o filtro de projeto é obrigatório. Sem ele
// na URL, a tela escolhe o projeto ativo atualizado mais recentemente.

const route = useRoute()
const projectsError = ref<string | null>(null)

async function loadProjects(): Promise<void> {
  projectsError.value = null
  try {
    await projectStore.ensureLoaded()
  } catch (err) {
    projectsError.value = isApiError(err) ? err.message : 'Não foi possível carregar os projetos.'
  }
}

onMounted(loadProjects)

// Vale também quando a URL perde o projeto com a tela aberta (ex.: clicar "Tarefas" no menu
// estando aqui). Só na rota de tarefas: ao sair, a URL muda antes de o componente desmontar.
watch(
  () => [projectStore.loaded, filters.value.project] as const,
  ([loaded, project]) => {
    if (!loaded || project || route.name !== 'tasks') return
    const preferred = projectStore.activeProjects[0] ?? projectStore.projects[0]
    if (preferred) void setFilters({ project: preferred.id })
  },
  { immediate: true },
)

const currentProject = computed(() => projectStore.byId(filters.value.project))
const canCreate = computed(() => projectStore.activeProjects.length > 0)

const hasFilters = computed(() =>
  Boolean(filters.value.search || filters.value.status || filters.value.priority),
)
const tasks = computed(() => result.value?.items ?? [])

function clearFilters(): void {
  void setFilters({ search: '', status: '', priority: '' })
}

// ─── Status e prioridade na linha ──────────────────────────────────────────

// Um conjunto, e não um id só: alterações em linhas diferentes podem estar em andamento juntas.
const busyTaskIds = ref(new Set<string>())

function statusOptions(task: Task) {
  return [task.status, ...STATUS_TRANSITIONS[task.status]].map((value) => ({
    value,
    label: taskStatusLabels[value],
  }))
}

/** Troca a linha pela resposta da API; com filtro de status ou prioridade, recarrega a página. */
function applyUpdate(updated: Task): void {
  if (filters.value.status || filters.value.priority) {
    void load()
    return
  }
  const current = result.value
  if (current) {
    result.value = {
      ...current,
      items: current.items.map((task) => (task.id === updated.id ? updated : task)),
    }
  }
}

async function runRowUpdate(task: Task, action: () => Promise<Task>, success: string) {
  // Uma alteração por linha de cada vez: evita que respostas fora de ordem deixem a linha antiga.
  if (busyTaskIds.value.has(task.id)) return
  busyTaskIds.value.add(task.id)
  try {
    applyUpdate(await action())
    toast.success(success)
  } catch (err) {
    toast.error(isApiError(err) ? err.message : 'Não foi possível atualizar a tarefa.', {
      title: 'Alteração não aplicada',
    })
  } finally {
    busyTaskIds.value.delete(task.id)
  }
}

function changeStatus(task: Task, status: TaskStatus): void {
  if (status === task.status) return
  void runRowUpdate(
    task,
    () => taskService.changeStatus(task.projectId, task.id, status),
    `Status alterado para “${taskStatusLabels[status]}”.`,
  )
}

function changePriority(task: Task, priority: TaskPriority): void {
  if (priority === task.priority) return
  void runRowUpdate(
    task,
    () => taskService.changePriority(task.projectId, task.id, priority),
    `Prioridade alterada para “${taskPriorityLabels[priority]}”.`,
  )
}

// ─── Modais ────────────────────────────────────────────────────────────────

const formOpen = ref(false)
const deleteOpen = ref(false)
const selected = ref<Task | null>(null)

function openCreate(): void {
  selected.value = null
  formOpen.value = true
}

function openEdit(task: Task): void {
  selected.value = task
  formOpen.value = true
}

function openDelete(task: Task): void {
  selected.value = task
  deleteOpen.value = true
}

function onSaved(task: Task): void {
  if (selected.value) {
    toast.success('Tarefa atualizada.')
    applyUpdate(task)
    return
  }

  toast.success(`Tarefa “${task.title}” criada.`)
  // Criada em outro projeto: leva a listagem até ele; no mesmo, recarrega.
  if (task.projectId !== filters.value.project) {
    void setFilters({ project: task.projectId, search: '', status: '', priority: '' })
  } else {
    void load()
  }
}
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="mb-1">Tarefas</h1>
        <p class="text-body-secondary mb-0">Acompanhe o andamento das tarefas de cada projeto.</p>
      </div>
      <AppButton :icon="Plus" :disabled="!canCreate" @click="openCreate">Nova tarefa</AppButton>
    </header>

    <div v-if="!projectStore.loaded && !projectsError" class="card">
      <AppLoading />
    </div>

    <div v-else-if="projectsError" class="card">
      <AppEmptyState
        :icon="CircleAlert"
        title="Não foi possível carregar os projetos"
        :description="projectsError"
      >
        <AppButton :icon="RefreshCw" size="sm" @click="loadProjects">Tentar novamente</AppButton>
      </AppEmptyState>
    </div>

    <div v-else-if="!projectStore.projects.length" class="card">
      <AppEmptyState
        :icon="FolderPlus"
        title="Nenhum projeto ainda"
        description="Tarefas pertencem a um projeto. Crie um projeto para começar."
      >
        <RouterLink :to="{ name: 'projects' }" class="btn btn-primary btn-sm">
          Ir para projetos
        </RouterLink>
      </AppEmptyState>
    </div>

    <div v-else class="card">
      <div class="list-filters task-filters">
        <select
          class="form-select list-filters__project"
          aria-label="Projeto"
          :value="filters.project"
          @change="
            setFilters({
              project: ($event.target as HTMLSelectElement).value,
              search: '',
              status: '',
              priority: '',
            })
          "
        >
          <option v-if="!currentProject" value="" disabled>Selecione um projeto</option>
          <option v-for="project in projectStore.projects" :key="project.id" :value="project.id">
            {{ project.name }}{{ project.status === 'Archived' ? ' (arquivado)' : '' }}
          </option>
        </select>

        <SearchInput
          class="list-filters__search"
          :model-value="filters.search"
          label="Buscar tarefas pelo título"
          :maxlength="limits.task.titleMax"
          placeholder="Buscar pelo título"
          @update:model-value="(search) => setFilters({ search })"
        />

        <select
          class="form-select list-filters__select"
          aria-label="Filtrar por status"
          :value="filters.status"
          @change="
            setFilters({ status: ($event.target as HTMLSelectElement).value as TaskStatus | '' })
          "
        >
          <option value="">Todos os status</option>
          <option v-for="status in TASK_STATUSES" :key="status" :value="status">
            {{ taskStatusLabels[status] }}
          </option>
        </select>

        <select
          class="form-select list-filters__select"
          aria-label="Filtrar por prioridade"
          :value="filters.priority"
          @change="
            setFilters({
              priority: ($event.target as HTMLSelectElement).value as TaskPriority | '',
            })
          "
        >
          <option value="">Todas as prioridades</option>
          <option v-for="priority in TASK_PRIORITIES" :key="priority" :value="priority">
            {{ taskPriorityLabels[priority] }}
          </option>
        </select>

        <select
          class="form-select list-filters__select"
          aria-label="Ordenar"
          :value="filters.sort"
          @change="setFilters({ sort: ($event.target as HTMLSelectElement).value as TaskSort })"
        >
          <option v-for="[value, option] in sortOptions" :key="value" :value="value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div
        v-if="currentProject?.status === 'Archived'"
        class="alert alert-secondary rounded-0 border-start-0 border-end-0 py-2 mb-0"
        role="status"
      >
        {{ ARCHIVED_PROJECT_RULE }}
      </div>

      <div v-if="error && !tasks.length" class="border-top">
        <AppEmptyState
          :icon="CircleAlert"
          title="Não foi possível carregar as tarefas"
          :description="error"
        >
          <AppButton :icon="RefreshCw" size="sm" @click="load">Tentar novamente</AppButton>
        </AppEmptyState>
      </div>

      <template v-else>
        <div
          v-if="error"
          class="alert alert-warning rounded-0 border-start-0 border-end-0 py-2 mb-0"
          role="alert"
        >
          {{ error }}
        </div>

        <AppDataTable
          :columns="columns"
          :rows="tasks"
          :loading="loading"
          caption="Lista de tarefas"
        >
          <template #cell-title="{ row }">
            <span class="row-title" :class="{ 'is-closed': isClosed(row) }">{{ row.title }}</span>
            <p v-if="row.description" class="row-subtitle">{{ row.description }}</p>
            <p v-if="row.dueDate" class="row-subtitle d-md-none">
              Prazo: {{ formatDateTime(row.dueDate) }}
            </p>
          </template>

          <template #cell-status="{ row }">
            <TaskInlineSelect
              :value="row.status"
              :options="statusOptions(row)"
              :tone="taskStatusTones[row.status]"
              :label="`Status de ${row.title}`"
              :busy="busyTaskIds.has(row.id)"
              @change="(status) => changeStatus(row, status)"
            />
          </template>

          <template #cell-priority="{ row }">
            <TaskInlineSelect
              :value="row.priority"
              :options="priorityOptions"
              :tone="taskPriorityTones[row.priority]"
              :label="`Prioridade de ${row.title}`"
              :busy="busyTaskIds.has(row.id)"
              :disabled="isClosed(row)"
              disabled-reason="Reabra a tarefa para mudar a prioridade."
              @change="(priority) => changePriority(row, priority)"
            />
          </template>

          <template #cell-dueDate="{ row }">
            <span v-if="!row.dueDate" class="text-body-tertiary">—</span>
            <span
              v-else
              class="text-nowrap"
              :class="isOverdue(row) ? 'text-danger fw-medium' : 'text-body-secondary'"
            >
              {{ formatDateTime(row.dueDate) }}
              <span v-if="isOverdue(row)" class="overdue-tag">Atrasada</span>
            </span>
          </template>

          <template #cell-actions="{ row }">
            <div class="row-actions">
              <button
                type="button"
                class="btn btn-link row-action"
                :aria-label="`Editar ${row.title}`"
                :title="isClosed(row) ? 'Reabra a tarefa para editar' : 'Editar'"
                :disabled="isClosed(row)"
                @click="openEdit(row)"
              >
                <Pencil :size="16" />
              </button>
              <button
                type="button"
                class="btn btn-link row-action row-action--danger"
                :aria-label="`Excluir ${row.title}`"
                title="Excluir"
                @click="openDelete(row)"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </template>

          <template #empty>
            <AppEmptyState
              v-if="hasFilters"
              :icon="SearchX"
              title="Nenhuma tarefa encontrada"
              description="Nenhuma tarefa deste projeto corresponde aos filtros aplicados."
            >
              <AppButton variant="light" size="sm" @click="clearFilters">Limpar filtros</AppButton>
            </AppEmptyState>
            <AppEmptyState
              v-else
              :icon="ListPlus"
              title="Nenhuma tarefa neste projeto"
              :description="
                currentProject?.status === 'Archived'
                  ? ARCHIVED_PROJECT_RULE
                  : 'Crie a primeira tarefa deste projeto.'
              "
            >
              <AppButton
                v-if="currentProject?.status !== 'Archived'"
                :icon="Plus"
                size="sm"
                @click="openCreate"
              >
                Nova tarefa
              </AppButton>
            </AppEmptyState>
          </template>
        </AppDataTable>
      </template>

      <footer v-if="result && result.totalCount > 0" class="list-footer">
        <AppPagination
          :page="filters.page"
          :page-size="pageSize"
          :total-count="result.totalCount"
          :total-pages="result.totalPages"
          :disabled="loading"
          @update:page="(page) => setFilters({ page })"
        />
      </footer>
    </div>

    <TaskFormModal
      v-model:open="formOpen"
      :task="selected"
      :default-project-id="filters.project"
      @saved="onSaved"
    />
    <TaskDeleteDialog v-model:open="deleteOpen" :task="selected" @deleted="load" />
  </section>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

// Cinco campos: em grade, projeto e busca dividem a primeira linha e os três selects a segunda;
// só em telas muito largas cabe tudo em uma linha.
.task-filters {
  display: grid;
  grid-template-columns: 1fr;

  @include media-up(md) {
    grid-template-columns: repeat(6, minmax(0, 1fr));

    .list-filters__project {
      grid-column: span 2;
    }

    .list-filters__search {
      grid-column: span 4;
    }

    .list-filters__select {
      grid-column: span 2;
    }
  }

  @include media-up(xxl) {
    grid-template-columns: 3fr 4fr 2fr 2fr 2fr;

    .list-filters__project,
    .list-filters__search,
    .list-filters__select {
      grid-column: auto;
    }
  }
}

.row-title.is-closed {
  color: $color-text-secondary;
}

.overdue-tag {
  padding: 0 0.375rem;
  margin-left: $space-1;
  font-size: $font-size-xs;
  color: $red-700;
  background: $red-50;
  border-radius: $radius-pill;
}
</style>
