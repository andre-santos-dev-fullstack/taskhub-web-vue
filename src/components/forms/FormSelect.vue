<script setup lang="ts" generic="T extends string">
import type { SelectOption } from '@/types/ui'

import FormField from './FormField.vue'

defineProps<{
  label: string
  options: readonly SelectOption<T>[]
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  /** Primeira opção vazia (ex.: "Selecione…"); só para campos que aceitam ficar sem valor. */
  placeholder?: string
}>()

const model = defineModel<T | ''>({ required: true })
</script>

<template>
  <FormField v-slot="field" :label="label" :error="error" :hint="hint" :required="required">
    <select
      :id="field.id"
      v-model="model"
      class="form-select"
      :class="{ 'is-invalid': field.invalid }"
      :required="required"
      :disabled="disabled"
      :aria-invalid="field.invalid || undefined"
      :aria-describedby="field.describedBy"
    >
      <option v-if="placeholder !== undefined" value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </FormField>
</template>
