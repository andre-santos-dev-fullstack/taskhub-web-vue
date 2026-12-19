<script setup lang="ts">
import { ref } from 'vue'

import AppConfirmDialog from '@/components/common/AppConfirmDialog.vue'
import { isApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import type { Project } from '@/types/api'

import { projectService } from '../services/projectService'
import { useProjectStore } from '../stores/projectStore'

const { project } = defineProps<{ project: Project | null }>()

const emit = defineEmits<{ deleted: [project: Project] }>()

const open = defineModel<boolean>('open', { required: true })

const toast = useToastStore()
const projectStore = useProjectStore()
const deleting = ref(false)

async function confirm(): Promise<void> {
  if (!project) return

  deleting.value = true
  try {
    await projectService.remove(project.id)
    projectStore.invalidate()
    toast.success(`O projeto “${project.name}” foi excluído.`)
    open.value = false
    emit('deleted', project)
  } catch (error) {
    toast.error(isApiError(error) ? error.message : 'Não foi possível excluir o projeto.', {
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
    title="Excluir projeto"
    :message="`O projeto “${project?.name ?? ''}” e todas as suas tarefas deixarão de ficar acessíveis. Deseja continuar?`"
    confirm-label="Excluir projeto"
    :loading="deleting"
    @confirm="confirm"
  />
</template>
