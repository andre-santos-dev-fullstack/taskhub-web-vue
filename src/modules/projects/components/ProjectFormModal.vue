<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import FormInput from '@/components/forms/FormInput.vue'
import FormSelect from '@/components/forms/FormSelect.vue'
import FormTextarea from '@/components/forms/FormTextarea.vue'
import { limits } from '@/config/limits'
import { isApiError } from '@/services/apiError'
import { PROJECT_STATUSES, type Project, type ProjectStatus } from '@/types/api'
import { projectStatusLabels } from '@/utils/labels'
import {
  fieldErrorsFromApi,
  hasErrors,
  rules,
  validate,
  type FieldErrors,
} from '@/utils/validation'

import { projectService } from '../services/projectService'
import { useProjectStore } from '../stores/projectStore'

interface ProjectForm {
  name: string
  description: string
  status: ProjectStatus
}

/** Sem `project`, cria; com ele, edita (inclusive o status, que só existe na edição). */
const { project = null } = defineProps<{ project?: Project | null }>()

const emit = defineEmits<{ saved: [project: Project] }>()

const open = defineModel<boolean>('open', { required: true })

const projectStore = useProjectStore()

const isEdit = computed(() => project !== null)

const form = reactive<ProjectForm>({ name: '', description: '', status: 'Active' })
const errors = ref<FieldErrors<ProjectForm>>({})
const formError = ref<string | null>(null)
const saving = ref(false)

const statusOptions = PROJECT_STATUSES.map((value) => ({
  value,
  label: projectStatusLabels[value],
}))

const schema = {
  name: [rules.required('Informe o nome do projeto.'), rules.maxLength(limits.project.nameMax)],
  description: [rules.maxLength(limits.project.descriptionMax)],
}

// Cada abertura começa do estado do projeto (ou vazia), descartando edições não salvas.
watch(open, (isOpen) => {
  if (!isOpen) return
  form.name = project?.name ?? ''
  form.description = project?.description ?? ''
  form.status = project?.status ?? 'Active'
  errors.value = {}
  formError.value = null
})

async function submit(): Promise<void> {
  formError.value = null
  errors.value = validate(form, schema)
  if (hasErrors(errors.value)) return

  const name = form.name.trim()
  // A API guarda descrição ausente como null; texto só de espaços também vira null.
  const description = form.description.trim() || null

  saving.value = true
  try {
    const saved = project
      ? await projectService.update(project.id, { name, description, status: form.status })
      : await projectService.create({ name, description })

    projectStore.invalidate()
    emit('saved', saved)
    open.value = false
  } catch (error) {
    if (!isApiError(error)) throw error

    errors.value = fieldErrorsFromApi<ProjectForm>(error.fieldErrors, [
      'name',
      'description',
      'status',
    ])
    formError.value = hasErrors(errors.value) ? null : error.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppModal
    v-model:open="open"
    :title="isEdit ? 'Editar projeto' : 'Novo projeto'"
    :persistent="saving"
  >
    <form id="project-form" novalidate class="d-grid gap-3" @submit.prevent="submit">
      <div v-if="formError" class="alert alert-danger py-2 mb-0" role="alert">{{ formError }}</div>

      <FormInput
        v-model="form.name"
        label="Nome"
        :maxlength="limits.project.nameMax"
        :error="errors.name"
        required
      />
      <FormTextarea
        v-model="form.description"
        label="Descrição"
        :maxlength="limits.project.descriptionMax"
        :error="errors.description"
      />
      <FormSelect
        v-if="isEdit"
        v-model="form.status"
        label="Status"
        :options="statusOptions"
        :error="errors.status"
        hint="Projeto arquivado continua consultável, mas não recebe novas tarefas."
        required
      />
    </form>

    <template #footer>
      <AppButton variant="light" :disabled="saving" @click="open = false">Cancelar</AppButton>
      <AppButton type="submit" form="project-form" :loading="saving">
        {{ isEdit ? 'Salvar alterações' : 'Criar projeto' }}
      </AppButton>
    </template>
  </AppModal>
</template>
