<script setup lang="ts">
import { CircleAlert, FolderPlus, Pencil, Plus, RefreshCw, SearchX, Trash2 } from '@lucide/vue'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import AppDataTable from '@/components/common/AppDataTable.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppPagination from '@/components/common/AppPagination.vue'
import AppStatusBadge from '@/components/common/AppStatusBadge.vue'
import SearchInput from '@/components/forms/SearchInput.vue'
import { limits } from '@/config/limits'
import { useToastStore } from '@/stores/toast'
import { PROJECT_STATUSES, type Project, type ProjectStatus } from '@/types/api'
import type { TableColumn } from '@/types/ui'
import { formatRelative } from '@/utils/format'
import { projectStatusLabels } from '@/utils/labels'

import ProjectDeleteDialog from '../components/ProjectDeleteDialog.vue'
import ProjectFormModal from '../components/ProjectFormModal.vue'
import { PROJECT_SORTS, useProjectList, type ProjectSort } from '../composables/useProjectList'

const toast = useToastStore()
const { filters, result, loading, error, load, setFilters, pageSize } = useProjectList()

const columns: TableColumn[] = [
  { key: 'name', label: 'Projeto' },
  { key: 'status', label: 'Status' },
  { key: 'updatedAt', label: 'Atualizado', class: 'd-none d-md-table-cell' },
  { key: 'actions', label: 'Ações', class: 'text-end', srOnly: true },
]

const sortOptions = Object.entries(PROJECT_SORTS) as [ProjectSort, { label: string }][]

const hasFilters = computed(() => Boolean(filters.value.search || filters.value.status))
const projects = computed(() => result.value?.items ?? [])

function clearFilters(): void {
  void setFilters({ search: '', status: '' })
}

// Modal de criação/edição e diálogo de exclusão compartilham o projeto em foco.
const formOpen = ref(false)
const deleteOpen = ref(false)
const selected = ref<Project | null>(null)

function openCreate(): void {
  selected.value = null
  formOpen.value = true
}

function openEdit(project: Project): void {
  selected.value = project
  formOpen.value = true
}

function openDelete(project: Project): void {
  selected.value = project
  deleteOpen.value = true
}

function onSaved(project: Project): void {
  toast.success(selected.value ? 'Projeto atualizado.' : `Projeto “${project.name}” criado.`)
  void load()
}
</script>

<template>
  <section>
    <header class="page-header">
      <div>
        <h1 class="mb-1">Projetos</h1>
        <p class="text-body-secondary mb-0">Crie, acompanhe e arquive seus projetos.</p>
      </div>
      <AppButton :icon="Plus" @click="openCreate">Novo projeto</AppButton>
    </header>

    <div class="card">
      <div class="list-filters">
        <SearchInput
          class="list-filters__search"
          :model-value="filters.search"
          label="Buscar projetos pelo nome"
          :maxlength="limits.project.nameMax"
          placeholder="Buscar pelo nome"
          @update:model-value="(search) => setFilters({ search })"
        />

        <select
          class="form-select list-filters__select"
          aria-label="Filtrar por status"
          :value="filters.status"
          @change="
            setFilters({ status: ($event.target as HTMLSelectElement).value as ProjectStatus | '' })
          "
        >
          <option value="">Todos os status</option>
          <option v-for="status in PROJECT_STATUSES" :key="status" :value="status">
            {{ projectStatusLabels[status] }}
          </option>
        </select>

        <select
          class="form-select list-filters__select"
          aria-label="Ordenar"
          :value="filters.sort"
          @change="setFilters({ sort: ($event.target as HTMLSelectElement).value as ProjectSort })"
        >
          <option v-for="[value, option] in sortOptions" :key="value" :value="value">
            {{ option.label }}
          </option>
        </select>
      </div>

      <div v-if="error && !projects.length" class="border-top">
        <AppEmptyState
          :icon="CircleAlert"
          title="Não foi possível carregar os projetos"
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
          :rows="projects"
          :loading="loading"
          caption="Lista de projetos"
        >
          <template #cell-name="{ row }">
            <RouterLink :to="{ name: 'project-detail', params: { id: row.id } }" class="row-title">
              {{ row.name }}
            </RouterLink>
            <p v-if="row.description" class="row-subtitle">{{ row.description }}</p>
          </template>

          <template #cell-status="{ row }">
            <AppStatusBadge kind="project" :value="row.status" />
          </template>

          <template #cell-updatedAt="{ row }">
            <span class="text-body-secondary text-nowrap">{{ formatRelative(row.updatedAt) }}</span>
          </template>

          <template #cell-actions="{ row }">
            <div class="row-actions">
              <button
                type="button"
                class="btn btn-link row-action"
                :aria-label="`Editar ${row.name}`"
                title="Editar"
                @click="openEdit(row)"
              >
                <Pencil :size="16" />
              </button>
              <button
                type="button"
                class="btn btn-link row-action row-action--danger"
                :aria-label="`Excluir ${row.name}`"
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
              title="Nenhum projeto encontrado"
              description="Nenhum projeto corresponde aos filtros aplicados."
            >
              <AppButton variant="light" size="sm" @click="clearFilters">Limpar filtros</AppButton>
            </AppEmptyState>
            <AppEmptyState
              v-else
              :icon="FolderPlus"
              title="Nenhum projeto ainda"
              description="Crie o primeiro projeto para começar a organizar suas tarefas."
            >
              <AppButton :icon="Plus" size="sm" @click="openCreate">Novo projeto</AppButton>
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

    <ProjectFormModal v-model:open="formOpen" :project="selected" @saved="onSaved" />
    <ProjectDeleteDialog v-model:open="deleteOpen" :project="selected" @deleted="load" />
  </section>
</template>
