<script setup lang="ts">
import {
  CircleAlert,
  FolderPlus,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  Trash2,
} from '@lucide/vue'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import AppDataTable from '@/components/common/AppDataTable.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppPagination from '@/components/common/AppPagination.vue'
import AppStatusBadge from '@/components/common/AppStatusBadge.vue'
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

// Busca com espera: só consulta a API quando a pessoa para de digitar.
const searchInput = ref(filters.value.search)
let searchTimer: ReturnType<typeof setTimeout> | undefined

watch(searchInput, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => void setFilters({ search: value }), 350)
})

// A URL também muda por fora (Voltar, link): o campo acompanha.
watch(
  () => filters.value.search,
  (value) => {
    if (value !== searchInput.value.trim()) searchInput.value = value
  },
)

onBeforeUnmount(() => clearTimeout(searchTimer))

const hasFilters = computed(() => Boolean(filters.value.search || filters.value.status))
const projects = computed(() => result.value?.items ?? [])

function clearFilters(): void {
  searchInput.value = ''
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
      <div class="filters">
        <div class="filters__search">
          <Search :size="16" class="filters__search-icon" aria-hidden="true" />
          <input
            v-model="searchInput"
            type="search"
            class="form-control"
            placeholder="Buscar pelo nome"
            aria-label="Buscar projetos pelo nome"
          />
        </div>

        <select
          class="form-select filters__select"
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
          class="form-select filters__select"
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
            <RouterLink
              :to="{ name: 'project-detail', params: { id: row.id } }"
              class="project-name"
            >
              {{ row.name }}
            </RouterLink>
            <p v-if="row.description" class="project-description">{{ row.description }}</p>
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

      <footer v-if="result && result.totalCount > 0" class="card-footer">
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

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: $space-3;
  padding: $space-4 $space-5;
}

.filters__search {
  position: relative;
  flex: 1 1 16rem;

  .form-control {
    padding-left: 2.25rem;
  }
}

.filters__search-icon {
  position: absolute;
  top: 50%;
  left: $space-3;
  color: $color-text-muted;
  transform: translateY(-50%);
}

.filters__select {
  flex: 1 1 12rem;

  @include media-up(md) {
    flex: 0 0 13rem;
  }
}

.project-name {
  font-weight: $font-weight-medium;
  color: $color-text;

  &:hover {
    color: $color-primary;
  }
}

.project-description {
  display: -webkit-box;
  max-width: 36rem;
  margin: 2px 0 0;
  overflow: hidden;
  font-size: $font-size-sm;
  color: $color-text-secondary;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.row-actions {
  display: inline-flex;
  gap: $space-1;
}

.row-action {
  padding: $space-1 $space-2;
  color: $color-text-secondary;
  border-radius: $radius-sm;

  &:hover {
    color: $color-text;
    background: $gray-100;
  }

  &--danger:hover {
    color: $color-danger;
    background: $red-50;
  }
}

.card-footer {
  padding: $space-3 $space-5;
  background: $color-surface;
  border-color: $color-border;
}
</style>
