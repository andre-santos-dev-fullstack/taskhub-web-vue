<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { computed, ref } from 'vue'

import FormField from './FormField.vue'

const { type = 'text' } = defineProps<{
  label: string
  type?: 'text' | 'email' | 'password' | 'search' | 'datetime-local'
  error?: string
  hint?: string
  autocomplete?: string
  maxlength?: number
  required?: boolean
  disabled?: boolean
  placeholder?: string
  min?: string
}>()

const model = defineModel<string>({ required: true })

// Senha pode ser revelada para conferência; o padrão continua oculto.
const revealed = ref(false)
const inputType = computed(() => (type === 'password' && revealed.value ? 'text' : type))
</script>

<template>
  <FormField v-slot="field" :label="label" :error="error" :hint="hint" :required="required">
    <div class="form-input__control" :class="{ 'has-toggle': type === 'password' }">
      <input
        :id="field.id"
        v-model="model"
        :type="inputType"
        class="form-control"
        :class="{ 'is-invalid': field.invalid }"
        :autocomplete="autocomplete"
        :maxlength="maxlength"
        :required="required"
        :disabled="disabled"
        :placeholder="placeholder"
        :min="min"
        :aria-invalid="field.invalid || undefined"
        :aria-describedby="field.describedBy"
      />

      <button
        v-if="type === 'password'"
        type="button"
        class="btn btn-link form-input__toggle"
        :aria-label="revealed ? 'Ocultar senha' : 'Mostrar senha'"
        :aria-pressed="revealed"
        @click="revealed = !revealed"
      >
        <EyeOff v-if="revealed" :size="18" />
        <Eye v-else :size="18" />
      </button>
    </div>
  </FormField>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.form-input__control {
  position: relative;

  &.has-toggle .form-control {
    padding-right: 2.75rem;
    // O ícone de inválido do Bootstrap ficaria por baixo do botão de revelar.
    background-image: none;
  }
}

.form-input__toggle {
  position: absolute;
  top: 50%;
  right: $space-1;
  padding: $space-1 $space-2;
  color: $color-text-muted;
  transform: translateY(-50%);

  &:hover {
    color: $color-text;
  }
}
</style>
