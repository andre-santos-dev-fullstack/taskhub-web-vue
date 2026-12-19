<script setup lang="ts">
import { Save } from '@lucide/vue'
import { computed, onMounted, ref } from 'vue'

import AppAvatar from '@/components/common/AppAvatar.vue'
import AppButton from '@/components/common/AppButton.vue'
import FormInput from '@/components/forms/FormInput.vue'
import { limits } from '@/config/limits'
import { useAuthStore } from '@/modules/auth/stores/authStore'
import { isApiError } from '@/services/apiError'
import { useToastStore } from '@/stores/toast'
import { formatDate, formatDateTime } from '@/utils/format'
import { userRoleLabels } from '@/utils/labels'
import {
  fieldErrorsFromApi,
  hasErrors,
  rules,
  validate,
  type FieldErrors,
} from '@/utils/validation'

import { userService } from '../services/userService'

interface ProfileForm {
  name: string
}

const auth = useAuthStore()
const toast = useToastStore()

// A sessão já tem o usuário; a tela mostra na hora e confirma com a API em seguida.
const user = computed(() => auth.user)

const form = ref<ProfileForm>({ name: user.value?.name ?? '' })
const errors = ref<FieldErrors<ProfileForm>>({})
const formError = ref<string | null>(null)
const saving = ref(false)

const changed = computed(() => form.value.name.trim() !== (user.value?.name ?? ''))

onMounted(async () => {
  try {
    const fresh = await userService.getProfile()
    const untouched = !changed.value
    auth.setUser(fresh)
    if (untouched) form.value.name = fresh.name
  } catch {
    // Sem atualização, a tela segue com os dados da sessão; 401 já é tratado pelo interceptor.
  }
})

const schema = {
  name: [rules.required('Informe o nome.'), rules.maxLength(limits.user.nameMax)],
}

function reset(): void {
  form.value.name = user.value?.name ?? ''
  errors.value = {}
  formError.value = null
}

async function submit(): Promise<void> {
  formError.value = null
  errors.value = validate(form.value, schema)
  if (hasErrors(errors.value) || !changed.value) return

  saving.value = true
  try {
    const updated = await userService.updateProfile({ name: form.value.name.trim() })
    auth.setUser(updated)
    form.value.name = updated.name
    toast.success('Perfil atualizado.')
  } catch (error) {
    if (!isApiError(error)) throw error
    errors.value = fieldErrorsFromApi<ProfileForm>(error.fieldErrors, ['name'])
    formError.value = hasErrors(errors.value) ? null : error.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section v-if="user">
    <header class="page-header">
      <div>
        <h1 class="mb-1">Perfil</h1>
        <p class="text-body-secondary mb-0">Seus dados de acesso ao TaskHub.</p>
      </div>
    </header>

    <div class="row g-3">
      <div class="col-12 col-lg-5">
        <div class="card h-100">
          <div class="card-body profile-summary">
            <AppAvatar :name="user.name" size="lg" />
            <div class="min-w-0">
              <p class="profile-summary__name">{{ user.name }}</p>
              <p class="profile-summary__email">{{ user.email }}</p>
            </div>
          </div>

          <dl class="detail-list">
            <div>
              <dt>Perfil de acesso</dt>
              <dd>{{ userRoleLabels[user.role] }}</dd>
            </div>
            <div>
              <dt>Situação</dt>
              <dd>
                <span class="status-dot" :class="user.isActive ? 'is-active' : 'is-inactive'" />
                {{ user.isActive ? 'Conta ativa' : 'Conta inativa' }}
              </dd>
            </div>
            <div>
              <dt>Membro desde</dt>
              <dd>{{ formatDate(user.createdAt) }}</dd>
            </div>
            <div>
              <dt>Última atualização</dt>
              <dd>{{ formatDateTime(user.updatedAt) }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="col-12 col-lg-7">
        <form class="card h-100" novalidate @submit.prevent="submit">
          <div class="card-body d-grid gap-3">
            <h2 class="h6 mb-0">Editar dados</h2>

            <div v-if="formError" class="alert alert-danger py-2 mb-0" role="alert">
              {{ formError }}
            </div>

            <FormInput
              v-model="form.name"
              label="Nome"
              autocomplete="name"
              :maxlength="limits.user.nameMax"
              :error="errors.name"
              required
            />

            <div>
              <p class="form-label mb-1">E-mail</p>
              <p class="mb-1">{{ user.email }}</p>
              <p class="form-text mb-0">
                O e-mail é a sua identidade de login e não pode ser alterado.
              </p>
            </div>
          </div>

          <div class="card-footer form-actions">
            <AppButton variant="light" :disabled="!changed || saving" @click="reset">
              Descartar
            </AppButton>
            <AppButton type="submit" :icon="Save" :loading="saving" :disabled="!changed">
              Salvar alterações
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.profile-summary {
  display: flex;
  align-items: center;
  gap: $space-4;
}

.profile-summary__name {
  margin: 0;
  overflow: hidden;
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-summary__email {
  margin: 0;
  overflow: hidden;
  color: $color-text-secondary;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;

  &.is-active {
    background: $color-success;
  }

  &.is-inactive {
    background: $gray-400;
  }
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: $space-2;
  padding: $space-3 $space-5;
  background: $color-surface;
  border-color: $color-border;
}
</style>
