<script setup lang="ts">
import { CheckCheck } from '@lucide/vue'
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="auth">
    <aside class="auth__brand" aria-hidden="true">
      <div class="auth__brand-inner">
        <span class="brand-mark"><CheckCheck :size="22" :stroke-width="2.5" /></span>
        <p class="auth__headline">Projetos e tarefas organizados em um só lugar.</p>
        <p class="auth__subline">Acompanhe prazos, prioridades e o andamento de cada entrega.</p>
      </div>
    </aside>

    <main class="auth__content">
      <div class="auth__panel">
        <div class="auth__logo d-lg-none">
          <span class="brand-mark brand-mark--sm"
            ><CheckCheck :size="18" :stroke-width="2.5"
          /></span>
          <span>TaskHub</span>
        </div>

        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
@use '@/assets/styles/tokens' as *;
@use '@/assets/styles/mixins' as *;

.auth {
  display: grid;
  min-height: 100vh;

  @include media-up(lg) {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  }
}

.auth__brand {
  display: none;
  position: relative;
  overflow: hidden;
  color: $gray-0;
  background: linear-gradient(150deg, $coral-600 0%, $coral-700 45%, $teal-700 140%);

  // Círculos decorativos, só no painel da marca.
  &::before,
  &::after {
    position: absolute;
    content: '';
    border-radius: 50%;
    background: rgba($gray-0, 0.08);
  }

  &::before {
    top: -6rem;
    right: -6rem;
    width: 22rem;
    height: 22rem;
  }

  &::after {
    bottom: -8rem;
    left: -4rem;
    width: 26rem;
    height: 26rem;
  }

  @include media-up(lg) {
    display: flex;
    align-items: flex-end;
  }
}

.auth__brand-inner {
  position: relative;
  z-index: 1;
  max-width: 28rem;
  padding: $space-12;
}

.brand-mark {
  display: inline-grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  margin-bottom: $space-6;
  color: $coral-600;
  background: $gray-0;
  border-radius: $radius-lg;

  &--sm {
    width: 2rem;
    height: 2rem;
    margin-bottom: 0;
    color: $gray-0;
    background: linear-gradient(135deg, $coral-400, $coral-600);
    border-radius: $radius-md;
  }
}

.auth__headline {
  margin-bottom: $space-3;
  font-size: $font-size-2xl;
  font-weight: $font-weight-semibold;
  line-height: $line-height-tight;
}

.auth__subline {
  margin: 0;
  color: rgba($gray-0, 0.85);
}

.auth__content {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: $space-8 $space-4;
  background: $color-surface;
}

.auth__panel {
  width: 100%;
  max-width: 24rem;
}

.auth__logo {
  display: flex;
  align-items: center;
  gap: $space-2;
  margin-bottom: $space-8;
  font-size: $font-size-lg;
  font-weight: $font-weight-bold;
}
</style>
