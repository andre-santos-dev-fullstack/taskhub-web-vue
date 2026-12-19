<script setup lang="ts">
import {
  ArrowLeft,
  CircleAlert,
  FolderX,
  ListTodo,
  Lock,
  Pencil,
  RefreshCw,
  Trash2,
} from '@lucide/vue'
import { computed, ref, shallowRef, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import AppStatusBadge from '@/components/common/AppStatusBadge.vue'
import { isApiError, type ApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import type { Project } from '@/types/api'
import { formatDateTime } from '@/utils/format'

import ProjectDeleteDialog from '../components/ProjectDeleteDialog.vue'
import ProjectFormModal from '../components/ProjectFormModal.vue'
import { projectService } from '../services/projectService'

const props = defineProps<{ id: string }>()

const router = useRouter()
const toast = useToastStore()

const project = shallowRef<Project | null>(null)
const loading = ref(false)
const loadError = shallowRef<ApiError | null>(null)

async function load(): Promise<void> {
  loading.value = true
  loadError.value = null

  try {
    project.value = await projectService.getById(props.id)
  } catch (error) {
    if (!isApiError(error)) throw error
    project.value = null
    loadError.value = error
  } finally {
    loading.value = false
  }
}

watch(() => props.id, load, { immediate: true })

// 404 e 403 têm estado próprio: não adianta "tentar novamente".
const errorState = computed(() => {
  const error = loadError.value
  if (!error) return null

  if (error.kind === 'notFound') {
    return {
      icon: FolderX,
      title: 'Projeto não encontrado',
      description: 'Ele pode ter sido excluído ou o endereço está incorreto.',
      retry: false,
    }
  }
  if (error.kind === 'forbidden') {
    return {
      icon: Lock,
      title: 'Sem acesso a este projeto',
      description: 'O projeto pertence a outro usuário.',
      retry: false,
    }
  }
  return {
    icon: CircleAlert,
    title: 'Não foi possível carregar o projeto',
    description: error.message,
    retry: true,
  }
})

const formOpen = ref(false)
const deleteOpen = ref(false)

function onSaved(updated: Project): void {
  project.value = updated
  toast.success('Projeto atualizado.')
}

function onDeleted(): void {
  void router.push({ name: 'projects' })
}
</script>

<template>
  <section>
    <RouterLink :to="{ name: 'projects' }" class="back-link">
      <ArrowLeft :size="16" aria-hidden="true" /> Voltar para projetos
    </RouterLink>

    <div v-if="loading && !project" class="card">
      <AppLoading label="Carregando o projeto…" />
    </div>

    <div v-else-if="errorState" class="card">
      <AppEmptyState
        :icon="errorState.icon"
        :title="errorState.title"
        :description="errorState.description"
      >
        <AppButton v-if="errorState.retry" :icon="RefreshCw" size="sm" @click="load">
          Tentar novamente
        </AppButton>
      </AppEmptyState>
    </div>

    <template v-else-if="project">
      <header class="page-header">
        <div class="min-w-0">
          <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h1 class="mb-0 text-break">{{ project.name }}</h1>
            <AppStatusBadge kind="project" :value="project.status" />
          </div>
          <p class="text-body-secondary mb-0">Criado em {{ formatDateTime(project.createdAt) }}</p>
        </div>
        <div class="d-flex gap-2">
          <RouterLink
            :to="{ name: 'tasks', query: { project: project.id } }"
            class="btn btn-secondary d-inline-flex align-items-center gap-2"
          >
            <ListTodo :size="17" aria-hidden="true" /> Ver tarefas
          </RouterLink>
          <AppButton variant="light" :icon="Pencil" @click="formOpen = true">Editar</AppButton>
          <AppButton variant="outline-primary" :icon="Trash2" @click="deleteOpen = true">
            Excluir
          </AppButton>
        </div>
      </header>

      <div v-if="project.status === 'Archived'" class="alert alert-secondary py-2" role="status">
        Projeto arquivado: continua consultável, mas não recebe novas tarefas.
      </div>

      <div class="card">
        <div class="card-body">
          <h2 class="h6 section-label">Descrição</h2>
          <p v-if="project.description" class="description">{{ project.description }}</p>
          <p v-else class="text-body-secondary fst-italic mb-0">Sem descrição.</p>
        </div>
        <dl class="details">
          <div>
            <dt>Status</dt>
            <dd><AppStatusBadge kind="project" :value="project.status" /></dd>
          </div>
          <div>
            <dt>Criado em</dt>
            <dd>{{ formatDateTime(project.createdAt) }}</dd>
          </div>
          <div>
            <dt>Última atualização</dt>
            <dd>{{ formatDateTime(project.updatedAt) }}</dd>
          </div>
        </dl>
      </div>

      <ProjectFormModal v-model:open="formOpen" :project="project" @saved="onSaved" />
      <ProjectDeleteDialog v-model:open="deleteOpen" :project="project" @deleted="onDeleted" />
    </template>
  </section>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

.back-link {
  display: inline-flex;
  align-items: center;
  gap: $space-1;
  margin-bottom: $space-4;
  font-size: $font-size-sm;
  font-weight: $font-weight-medium;
  color: $color-text-secondary;

  &:hover {
    color: $color-primary;
  }
}

.min-w-0 {
  min-width: 0;
}

.section-label {
  margin-bottom: $space-2;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  color: $color-text-muted;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.description {
  margin: 0;
  white-space: pre-line;
}

.details {
  display: grid;
  gap: $space-4;
  padding: $space-4 $space-5;
  margin: 0;
  border-top: $border-width solid $color-border;

  @include media-up(md) {
    grid-template-columns: repeat(3, 1fr);
  }

  dt {
    margin-bottom: $space-1;
    font-size: $font-size-xs;
    font-weight: $font-weight-medium;
    color: $color-text-muted;
  }

  dd {
    margin: 0;
  }
}
</style>
