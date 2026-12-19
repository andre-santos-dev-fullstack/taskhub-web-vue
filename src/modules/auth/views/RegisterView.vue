<script setup lang="ts">
import { UserPlus } from '@lucide/vue'
import { reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import AppButton from '@/components/common/AppButton.vue'
import FormInput from '@/components/forms/FormInput.vue'
import { limits } from '@/config/limits'
import { isApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import { safeRedirect } from '@/utils/redirect'
import {
  fieldErrorsFromApi,
  hasErrors,
  rules,
  validate,
  type FieldErrors,
} from '@/utils/validation'

import { useAuthStore } from '../stores/authStore'

interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const auth = useAuthStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

const form = reactive<RegisterForm>({ name: '', email: '', password: '', confirmPassword: '' })
const errors = ref<FieldErrors<RegisterForm>>({})
const formError = ref<string | null>(null)
const submitting = ref(false)

const { user } = limits

// Mesmas regras do RegisterUserRequestValidator da API.
const schema = {
  name: [rules.required('Informe o nome.'), rules.maxLength(user.nameMax)],
  email: [rules.required('Informe o e-mail.'), rules.email(), rules.maxLength(user.emailMax)],
  password: [
    rules.required('Informe a senha.'),
    rules.minLength(user.passwordMin),
    rules.maxLength(user.passwordMax),
    rules.pattern(/[A-Z]/, 'A senha deve conter ao menos uma letra maiúscula.'),
    rules.pattern(/[a-z]/, 'A senha deve conter ao menos uma letra minúscula.'),
    rules.pattern(/[0-9]/, 'A senha deve conter ao menos um dígito.'),
  ],
  confirmPassword: [
    rules.required('Confirme a senha.'),
    (value: string) => (value === form.password ? null : 'As senhas não conferem.'),
  ],
}

function showRegisterError(error: unknown): void {
  if (!isApiError(error)) throw error

  if (error.code === 'user.email_in_use') {
    errors.value = { email: error.message }
    return
  }

  errors.value = fieldErrorsFromApi<RegisterForm>(error.fieldErrors, ['name', 'email', 'password'])
  formError.value = hasErrors(errors.value) ? null : error.message
}

async function submit(): Promise<void> {
  formError.value = null
  errors.value = validate(form, schema)
  if (hasErrors(errors.value)) return

  submitting.value = true
  const credentials = { email: form.email.trim(), password: form.password }

  try {
    await auth.register({ name: form.name.trim(), ...credentials })
  } catch (error) {
    submitting.value = false
    showRegisterError(error)
    return
  }

  // A conta já existe a partir daqui. Se o login automático falhar, reenviar o formulário daria
  // "e-mail já cadastrado"; o caminho certo é a tela de login.
  try {
    await auth.login(credentials)
    toast.success('Conta criada com sucesso.')
    await router.replace(safeRedirect(route.query.redirect) ?? { name: 'dashboard' })
  } catch {
    toast.info('Conta criada. Entre com seu e-mail e senha para continuar.')
    await router.replace({ name: 'login', query: route.query })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="h3 mb-1">Criar conta</h1>
    <p class="text-body-secondary mb-4">Comece a organizar seus projetos.</p>

    <div v-if="formError" class="alert alert-danger py-2" role="alert">{{ formError }}</div>

    <form novalidate class="d-grid gap-3" @submit.prevent="submit">
      <FormInput
        v-model="form.name"
        label="Nome"
        autocomplete="name"
        :maxlength="user.nameMax"
        :error="errors.name"
        required
      />
      <FormInput
        v-model="form.email"
        label="E-mail"
        type="email"
        autocomplete="email"
        :maxlength="user.emailMax"
        :error="errors.email"
        required
      />
      <FormInput
        v-model="form.password"
        label="Senha"
        type="password"
        autocomplete="new-password"
        :maxlength="user.passwordMax"
        :error="errors.password"
        :hint="`Mínimo de ${user.passwordMin} caracteres, com letra maiúscula, minúscula e número.`"
        required
      />
      <FormInput
        v-model="form.confirmPassword"
        label="Confirmar senha"
        type="password"
        autocomplete="new-password"
        :maxlength="user.passwordMax"
        :error="errors.confirmPassword"
        required
      />

      <AppButton type="submit" :icon="UserPlus" :loading="submitting" block class="mt-2">
        {{ submitting ? 'Criando conta…' : 'Criar conta' }}
      </AppButton>
    </form>

    <p class="text-center text-body-secondary mt-4 mb-0">
      Já tem conta?
      <RouterLink :to="{ name: 'login', query: route.query }">Entrar</RouterLink>
    </p>
  </div>
</template>
