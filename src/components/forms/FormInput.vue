<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue'
import { computed, ref, useId } from 'vue'

const {
  type = 'text',
  error,
  hint,
} = defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  /** Mensagem de erro; quando presente, o campo fica inválido e a mensagem é lida pelo leitor de tela. */
  error?: string
  hint?: string
  autocomplete?: string
  maxlength?: number
  required?: boolean
  disabled?: boolean
  placeholder?: string
}>()

const model = defineModel<string>({ required: true })

const id = useId()
const errorId = `${id}-error`
const hintId = `${id}-hint`

// Senha pode ser revelada para conferência; o padrão continua oculto.
const revealed = ref(false)
const inputType = computed(() => (type === 'password' && revealed.value ? 'text' : type))

// O erro substitui a dica na tela, então só um dos dois descreve o campo.
const describedBy = computed(() => (error ? errorId : hint ? hintId : undefined))
</script>

<template>
  <div class="form-input">
    <label :for="id" class="form-label">
      {{ label }}
      <span v-if="required" class="text-danger" aria-hidden="true">*</span>
    </label>

    <div class="form-input__control" :class="{ 'has-toggle': type === 'password' }">
      <input
        :id="id"
        v-model="model"
        :type="inputType"
        class="form-control"
        :class="{ 'is-invalid': error }"
        :autocomplete="autocomplete"
        :maxlength="maxlength"
        :required="required"
        :disabled="disabled"
        :placeholder="placeholder"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="describedBy"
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

    <p v-if="error" :id="errorId" class="invalid-feedback d-block mb-0">{{ error }}</p>
    <p v-else-if="hint" :id="hintId" class="form-text mb-0">{{ hint }}</p>
  </div>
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
