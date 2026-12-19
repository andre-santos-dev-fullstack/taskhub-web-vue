<script setup lang="ts">
import { LogIn } from '@lucide/vue'
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import FormInput from '@/components/forms/FormInput.vue'
import { limits } from '@/config/limits'
import { isApiError } from '@/services/apiError'
import { safeRedirect } from '@/utils/redirect'
import {
  fieldErrorsFromApi,
  hasErrors,
  rules,
  validate,
  type FieldErrors,
} from '@/utils/validation'

import { useAuthStore } from '../stores/authStore'

interface LoginForm {
  email: string
  password: string
}

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = reactive<LoginForm>({ email: '', password: '' })
const errors = ref<FieldErrors<LoginForm>>({})
const formError = ref<string | null>(null)
const submitting = ref(false)

// Login só confere presença e tamanho, como a API: as regras de força da senha valem no cadastro.
const schema = {
  email: [
    rules.required('Informe o e-mail.'),
    rules.email(),
    rules.maxLength(limits.user.emailMax),
  ],
  password: [rules.required('Informe a senha.'), rules.maxLength(limits.user.passwordMax)],
}

async function submit(): Promise<void> {
  formError.value = null
  errors.value = validate(form, schema)
  if (hasErrors(errors.value)) return

  submitting.value = true
  try {
    await auth.login({ email: form.email.trim(), password: form.password })
    await router.replace(safeRedirect(route.query.redirect) ?? { name: 'dashboard' })
  } catch (error) {
    if (!isApiError(error)) throw error

    errors.value = fieldErrorsFromApi<LoginForm>(error.fieldErrors, ['email', 'password'])
    formError.value = hasErrors(errors.value) ? null : error.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="h3 mb-1">Entrar</h1>
    <p class="text-body-secondary mb-4">Acesse seus projetos e tarefas.</p>

    <div v-if="formError" class="alert alert-danger py-2" role="alert">{{ formError }}</div>

    <form novalidate class="d-grid gap-3" @submit.prevent="submit">
      <FormInput
        v-model="form.email"
        label="E-mail"
        type="email"
        autocomplete="email"
        :maxlength="limits.user.emailMax"
        :error="errors.email"
        required
      />
      <FormInput
        v-model="form.password"
        label="Senha"
        type="password"
        autocomplete="current-password"
        :maxlength="limits.user.passwordMax"
        :error="errors.password"
        required
      />

      <AppButton type="submit" :icon="LogIn" :loading="submitting" block class="mt-2">
        {{ submitting ? 'Entrando…' : 'Entrar' }}
      </AppButton>
    </form>

    <p class="text-center text-body-secondary mt-4 mb-0">
      Ainda não tem conta?
      <RouterLink :to="{ name: 'register', query: route.query }">Criar conta</RouterLink>
    </p>
  </div>
</template>
