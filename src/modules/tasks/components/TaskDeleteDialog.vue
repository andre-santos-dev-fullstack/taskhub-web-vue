<script setup lang="ts">
import { ref } from 'vue'

import AppConfirmDialog from '@/components/common/AppConfirmDialog.vue'
import { isApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import type { Task } from '@/types/api'

import { taskService } from '../services/taskService'

const { task } = defineProps<{ task: Task | null }>()

const emit = defineEmits<{ deleted: [task: Task] }>()

const open = defineModel<boolean>('open', { required: true })

const toast = useToastStore()
const deleting = ref(false)

async function confirm(): Promise<void> {
  if (!task) return

  deleting.value = true
  try {
    await taskService.remove(task.projectId, task.id)
    toast.success(`A tarefa “${task.title}” foi excluída.`)
    open.value = false
    emit('deleted', task)
  } catch (error) {
    toast.error(isApiError(error) ? error.message : 'Não foi possível excluir a tarefa.', {
      title: 'Exclusão não concluída',
    })
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <AppConfirmDialog
    v-model:open="open"
    title="Excluir tarefa"
    :message="`A tarefa “${task?.title ?? ''}” será excluída. Deseja continuar?`"
    confirm-label="Excluir tarefa"
    :loading="deleting"
    @confirm="confirm"
  />
</template>
