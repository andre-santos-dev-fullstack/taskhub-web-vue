<script setup lang="ts">
import { computed } from 'vue'

import type { ProjectStatus, TaskPriority, TaskStatus } from '@/types/api'
import { projectStatusLabels, taskPriorityLabels, taskStatusLabels } from '@/utils/labels'

type Tone = 'neutral' | 'brand' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

type BadgeProps =
  | { kind: 'project'; value: ProjectStatus }
  | { kind: 'task'; value: TaskStatus }
  | { kind: 'priority'; value: TaskPriority }

const props = defineProps<BadgeProps>()

const projectTones: Record<ProjectStatus, Tone> = { Active: 'success', Archived: 'neutral' }

const taskTones: Record<TaskStatus, Tone> = {
  Todo: 'neutral',
  InProgress: 'accent',
  Done: 'success',
  Cancelled: 'danger',
}

const priorityTones: Record<TaskPriority, Tone> = { Low: 'info', Medium: 'warning', High: 'brand' }

// Função com tipo de retorno explícito: o TypeScript garante que o switch cobre todos os `kind`.
function resolveBadge(): { label: string; tone: Tone } {
  switch (props.kind) {
    case 'project':
      return { label: projectStatusLabels[props.value], tone: projectTones[props.value] }
    case 'task':
      return { label: taskStatusLabels[props.value], tone: taskTones[props.value] }
    case 'priority':
      return { label: taskPriorityLabels[props.value], tone: priorityTones[props.value] }
  }
}

const badge = computed(resolveBadge)
</script>

<template>
  <span class="status-badge" :class="`tone-${badge.tone}`">
    <span class="status-badge__dot" aria-hidden="true" />
    {{ badge.label }}
  </span>
</template>

<style scoped lang="scss">
@use 'sass:list';
@use '@/assets/styles/tokens' as *;

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.125rem 0.625rem;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
  line-height: 1.5;
  white-space: nowrap;
  border-radius: $radius-pill;
}

.status-badge__dot {
  width: 0.375rem;
  height: 0.375rem;
  background: currentColor;
  border-radius: 50%;
}

@each $name, $pair in $tones {
  .tone-#{$name} {
    color: list.nth($pair, 2);
    background: list.nth($pair, 1);
  }
}
</style>
