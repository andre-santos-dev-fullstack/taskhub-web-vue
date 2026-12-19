<script setup lang="ts">
// Vitrine dos componentes e da identidade visual. Só existe em desenvolvimento (a rota não é
// registrada no build de produção); os valores abaixo são exemplos visuais, não dados da API.
import { FolderKanban, Plus, Trash2 } from '@lucide/vue'
import { ref } from 'vue'

import AppButton from '@/components/common/AppButton.vue'
import AppConfirmDialog from '@/components/common/AppConfirmDialog.vue'
import AppEmptyState from '@/components/common/AppEmptyState.vue'
import AppLoading from '@/components/common/AppLoading.vue'
import AppModal from '@/components/common/AppModal.vue'
import AppStatusBadge from '@/components/common/AppStatusBadge.vue'
import { useToastStore } from '@/stores/toast'
import { PROJECT_STATUSES, TASK_PRIORITIES, TASK_STATUSES } from '@/types/api'

const toast = useToastStore()

const modalOpen = ref(false)
const confirmOpen = ref(false)
const confirming = ref(false)
const buttonLoading = ref(false)

function simulateLoading(): void {
  buttonLoading.value = true
  setTimeout(() => (buttonLoading.value = false), 1500)
}

function confirmDelete(): void {
  confirming.value = true
  setTimeout(() => {
    confirming.value = false
    confirmOpen.value = false
    toast.success('O item foi excluído.', { title: 'Excluído' })
  }, 1200)
}

const swatches = [
  { name: 'Coral 600 · principal', className: 'sw-coral-600' },
  { name: 'Coral 400 · destaque', className: 'sw-coral-400' },
  { name: 'Coral 50 · fundo suave', className: 'sw-coral-50' },
  { name: 'Teal 600 · secundária', className: 'sw-teal-600' },
  { name: 'Teal 50 · fundo suave', className: 'sw-teal-50' },
  { name: 'Cinza 900 · texto', className: 'sw-gray-900' },
  { name: 'Cinza 600 · texto secundário', className: 'sw-gray-600' },
  { name: 'Cinza 50 · fundo', className: 'sw-gray-50' },
]
</script>

<template>
  <section class="showcase">
    <header class="page-header">
      <div>
        <h1 class="mb-1">Componentes</h1>
        <p class="text-body-secondary mb-0">Identidade visual e componentes base da aplicação.</p>
      </div>
      <AppButton :icon="Plus">Ação principal</AppButton>
    </header>

    <div class="card mb-4">
      <div class="card-body">
        <h2 class="h6 section-title">Paleta</h2>
        <div class="swatches">
          <div v-for="swatch in swatches" :key="swatch.name" class="swatch">
            <span class="swatch__color" :class="swatch.className" />
            <span class="swatch__name">{{ swatch.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div v-for="n in 4" :key="n" class="col-12 col-sm-6 col-xl-3">
        <div class="card stat-card h-100">
          <div class="card-body">
            <span class="stat-card__icon" :class="n % 2 ? 'is-brand' : 'is-accent'">
              <FolderKanban :size="18" />
            </span>
            <p class="stat-card__label">Indicador {{ n }}</p>
            <p class="stat-card__value">{{ n * 7 }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-12 col-lg-6">
        <div class="card h-100">
          <div class="card-body">
            <h2 class="h6 section-title">Botões</h2>
            <div class="d-flex flex-wrap gap-2 mb-3">
              <AppButton>Primário</AppButton>
              <AppButton variant="secondary">Secundário</AppButton>
              <AppButton variant="outline-primary">Contorno</AppButton>
              <AppButton variant="light">Neutro</AppButton>
              <AppButton variant="danger" :icon="Trash2">Excluir</AppButton>
            </div>
            <div class="d-flex flex-wrap gap-2">
              <AppButton size="sm">Pequeno</AppButton>
              <AppButton :loading="buttonLoading" @click="simulateLoading">
                {{ buttonLoading ? 'Salvando…' : 'Simular carregamento' }}
              </AppButton>
              <AppButton disabled>Desabilitado</AppButton>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card h-100">
          <div class="card-body">
            <h2 class="h6 section-title">Badges de status</h2>
            <div class="d-flex flex-wrap gap-2 mb-2">
              <AppStatusBadge v-for="s in PROJECT_STATUSES" :key="s" kind="project" :value="s" />
            </div>
            <div class="d-flex flex-wrap gap-2 mb-2">
              <AppStatusBadge v-for="s in TASK_STATUSES" :key="s" kind="task" :value="s" />
            </div>
            <div class="d-flex flex-wrap gap-2">
              <AppStatusBadge v-for="p in TASK_PRIORITIES" :key="p" kind="priority" :value="p" />
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card h-100">
          <div class="card-body">
            <h2 class="h6 section-title">Feedback</h2>
            <div class="d-flex flex-wrap gap-2">
              <AppButton variant="light" @click="toast.success('Projeto salvo com sucesso.')">
                Toast de sucesso
              </AppButton>
              <AppButton
                variant="light"
                @click="
                  toast.error('Transição de status inválida: Todo → Done.', {
                    title: 'Não foi possível salvar',
                  })
                "
              >
                Toast de erro
              </AppButton>
              <AppButton variant="light" @click="toast.info('Sua sessão expira em 5 minutos.')">
                Toast informativo
              </AppButton>
              <AppButton variant="light" @click="modalOpen = true">Abrir modal</AppButton>
              <AppButton variant="light" @click="confirmOpen = true">Confirmar exclusão</AppButton>
            </div>
          </div>
        </div>
      </div>

      <div class="col-12 col-lg-6">
        <div class="card h-100">
          <div class="card-body">
            <h2 class="h6 section-title">Formulário</h2>
            <div class="row g-3">
              <div class="col-12 col-sm-7">
                <label for="demo-name" class="form-label">Nome</label>
                <input id="demo-name" class="form-control" placeholder="Ex.: Portfólio" />
              </div>
              <div class="col-12 col-sm-5">
                <label for="demo-status" class="form-label">Status</label>
                <select id="demo-status" class="form-select">
                  <option>Ativo</option>
                  <option>Arquivado</option>
                </select>
              </div>
              <div class="col-12">
                <label for="demo-email" class="form-label">E-mail</label>
                <input id="demo-email" class="form-control is-invalid" value="ana@" />
                <div class="invalid-feedback">Informe um e-mail válido.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card mb-4">
      <div class="card-body pb-0">
        <h2 class="h6 section-title">Tabela</h2>
      </div>
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th scope="col">Título</th>
              <th scope="col">Status</th>
              <th scope="col">Prioridade</th>
              <th scope="col">Prazo</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Escrever README</td>
              <td><AppStatusBadge kind="task" value="InProgress" /></td>
              <td><AppStatusBadge kind="priority" value="High" /></td>
              <td class="text-body-secondary">20/12/2026</td>
            </tr>
            <tr>
              <td>Configurar CI</td>
              <td><AppStatusBadge kind="task" value="Todo" /></td>
              <td><AppStatusBadge kind="priority" value="Medium" /></td>
              <td class="text-body-secondary">—</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-12 col-lg-6">
        <div class="card h-100"><AppLoading /></div>
      </div>
      <div class="col-12 col-lg-6">
        <div class="card h-100">
          <AppEmptyState
            title="Nenhum projeto ainda"
            description="Crie o primeiro projeto para começar."
          >
            <AppButton :icon="Plus" size="sm">Novo projeto</AppButton>
          </AppEmptyState>
        </div>
      </div>
    </div>

    <AppModal v-model:open="modalOpen" title="Novo projeto">
      <label for="modal-name" class="form-label">Nome</label>
      <input id="modal-name" class="form-control" />
      <template #footer>
        <AppButton variant="light" @click="modalOpen = false">Cancelar</AppButton>
        <AppButton @click="modalOpen = false">Salvar</AppButton>
      </template>
    </AppModal>

    <AppConfirmDialog
      v-model:open="confirmOpen"
      title="Excluir projeto"
      message="O projeto e suas tarefas deixarão de ficar acessíveis. Deseja continuar?"
      confirm-label="Excluir"
      :loading="confirming"
      @confirm="confirmDelete"
    />
  </section>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;

.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: $space-4;
  margin-bottom: $space-6;
}

.section-title {
  margin-bottom: $space-4;
  font-size: $font-size-xs;
  font-weight: $font-weight-semibold;
  color: $color-text-muted;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: $space-3;
}

.swatch {
  display: flex;
  flex-direction: column;
  gap: $space-2;
}

.swatch__color {
  height: 3rem;
  border: $border-width solid $color-border;
  border-radius: $radius-md;
}

.swatch__name {
  font-size: $font-size-xs;
  color: $color-text-secondary;
}

.sw-coral-600 {
  background: $coral-600;
}
.sw-coral-400 {
  background: $coral-400;
}
.sw-coral-50 {
  background: $coral-50;
}
.sw-teal-600 {
  background: $teal-600;
}
.sw-teal-50 {
  background: $teal-50;
}
.sw-gray-900 {
  background: $gray-900;
}
.sw-gray-600 {
  background: $gray-600;
}
.sw-gray-50 {
  background: $gray-50;
}

.stat-card__icon {
  display: inline-grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin-bottom: $space-4;
  border-radius: $radius-md;

  &.is-brand {
    color: $coral-700;
    background: $color-primary-soft;
  }

  &.is-accent {
    color: $teal-700;
    background: $color-secondary-soft;
  }
}

.stat-card__label {
  margin-bottom: $space-1;
  font-size: $font-size-sm;
  color: $color-text-secondary;
}

.stat-card__value {
  margin: 0;
  font-size: $font-size-2xl;
  font-weight: $font-weight-semibold;
  line-height: $line-height-tight;
}
</style>
