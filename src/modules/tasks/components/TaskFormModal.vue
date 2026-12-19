<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

import AppButton from '@/components/common/AppButton.vue'
import AppModal from '@/components/common/AppModal.vue'
import FormInput from '@/components/forms/FormInput.vue'
import FormSelect from '@/components/forms/FormSelect.vue'
import FormTextarea from '@/components/forms/FormTextarea.vue'
import { limits } from '@/config/limits'
import { useProjectStore } from '@/modules/projects/stores/projectStore'
import { isApiError } from '@/services/apiError'
import { TASK_PRIORITIES, type Task, type TaskPriority } from '@/types/api'
import { dateTimeLocalToIso, isoToDateTimeLocal, toDateTimeLocal } from '@/utils/dates'
import { taskPriorityLabels } from '@/utils/labels'
import {
  fieldErrorsFromApi,
  hasErrors,
  rules,
  validate,
  type FieldErrors,
} from '@/utils/validation'

import { taskService } from '../services/taskService'

interface TaskForm {
  projectId: string
  title: string
  description: string
  priority: TaskPriority
  dueDate: string
}

/**
 * Sem `task`, cria no projeto escolhido; com ela, edita título, descrição e prazo. Projeto, status
 * e prioridade não fazem parte do PUT da API: status e prioridade mudam na própria listagem.
 */
const { task = null, defaultProjectId = '' } = defineProps<{
  task?: Task | null
  defaultProjectId?: string
}>()

const emit = defineEmits<{ saved: [task: Task] }>()

const open = defineModel<boolean>('open', { required: true })

const projectStore = useProjectStore()
const isEdit = computed(() => task !== null)

const form = reactive<TaskForm>({
  projectId: '',
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: '',
})
const errors = ref<FieldErrors<TaskForm>>({})
const formError = ref<string | null>(null)
const saving = ref(false)
const minDueDate = ref('')

// Prazo como estava ao abrir: se não mudou, a API não o compara com o presente (tarefa já
// atrasada pode ter o título corrigido sem inventar novo prazo).
let initialDueDate = ''

// Só projetos ativos recebem tarefas; a API recusa os arquivados com 409.
const projectOptions = computed(() =>
  projectStore.activeProjects.map((project) => ({ value: project.id, label: project.name })),
)
const projectName = computed(() => (task ? (projectStore.byId(task.projectId)?.name ?? '') : ''))
const priorityOptions = TASK_PRIORITIES.map((value) => ({
  value,
  label: taskPriorityLabels[value],
}))

watch(open, async (isOpen) => {
  if (!isOpen) return

  // O projeto padrão só pode ser escolhido depois de a lista carregar. Se falhar, o select fica
  // vazio e a validação pede o projeto.
  await projectStore.ensureLoaded().catch(() => undefined)
  initialDueDate = isoToDateTimeLocal(task?.dueDate ?? null)
  minDueDate.value = toDateTimeLocal(new Date())

  const defaultIsActive = projectStore.activeProjects.some((p) => p.id === defaultProjectId)
  form.projectId = task?.projectId ?? (defaultIsActive ? defaultProjectId : '')
  form.title = task?.title ?? ''
  form.description = task?.description ?? ''
  form.priority = task?.priority ?? 'Medium'
  form.dueDate = initialDueDate
  errors.value = {}
  formError.value = null
})

const dueDateNotInPast = (value: string) => {
  if (!value || value === initialDueDate) return null
  return new Date(value).getTime() < Date.now() ? 'O prazo não pode estar no passado.' : null
}

const schema = computed(() => ({
  projectId: isEdit.value ? [] : [rules.required('Escolha o projeto.')],
  title: [rules.required('Informe o título.'), rules.maxLength(limits.task.titleMax)],
  description: [rules.maxLength(limits.task.descriptionMax)],
  dueDate: [dueDateNotInPast],
}))

async function submit(): Promise<void> {
  formError.value = null
  errors.value = validate(form, schema.value)
  if (hasErrors(errors.value)) return

  const title = form.title.trim()
  const description = form.description.trim() || null
  const dueDate =
    task && form.dueDate === initialDueDate ? task.dueDate : dateTimeLocalToIso(form.dueDate)

  saving.value = true
  try {
    const saved = task
      ? await taskService.update(task.projectId, task.id, { title, description, dueDate })
      : await taskService.create(form.projectId, {
          title,
          description,
          priority: form.priority,
          dueDate,
        })

    emit('saved', saved)
    open.value = false
  } catch (error) {
    if (!isApiError(error)) throw error

    errors.value = fieldErrorsFromApi<TaskForm>(error.fieldErrors, [
      'title',
      'description',
      'priority',
      'dueDate',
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
    :title="isEdit ? 'Editar tarefa' : 'Nova tarefa'"
    size="lg"
    :persistent="saving"
  >
    <form id="task-form" novalidate class="row g-3" @submit.prevent="submit">
      <div v-if="formError" class="col-12">
        <div class="alert alert-danger py-2 mb-0" role="alert">{{ formError }}</div>
      </div>

      <div class="col-12">
        <FormSelect
          v-if="!isEdit"
          v-model="form.projectId"
          label="Projeto"
          :options="projectOptions"
          placeholder="Selecione um projeto"
          :error="errors.projectId"
          :hint="projectOptions.length ? undefined : 'Nenhum projeto ativo para receber tarefas.'"
          required
        />
        <template v-else>
          <p class="form-label mb-1">Projeto</p>
          <p class="mb-0">{{ projectName }}</p>
        </template>
      </div>

      <div class="col-12">
        <FormInput
          v-model="form.title"
          label="Título"
          :maxlength="limits.task.titleMax"
          :error="errors.title"
          required
        />
      </div>

      <div class="col-12">
        <FormTextarea
          v-model="form.description"
          label="Descrição"
          :maxlength="limits.task.descriptionMax"
          :error="errors.description"
        />
      </div>

      <div v-if="!isEdit" class="col-12 col-md-6">
        <FormSelect
          v-model="form.priority"
          label="Prioridade"
          :options="priorityOptions"
          :error="errors.priority"
        />
      </div>

      <div class="col-12" :class="{ 'col-md-6': !isEdit }">
        <FormInput
          v-model="form.dueDate"
          type="datetime-local"
          label="Prazo"
          :min="minDueDate"
          :error="errors.dueDate"
          hint="Opcional."
        />
      </div>
    </form>

    <template #footer>
      <AppButton variant="light" :disabled="saving" @click="open = false">Cancelar</AppButton>
      <AppButton type="submit" form="task-form" :loading="saving">
        {{ isEdit ? 'Salvar alterações' : 'Criar tarefa' }}
      </AppButton>
    </template>
  </AppModal>
</template>
