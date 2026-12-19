import { createRouter, createWebHistory } from 'vue-router'

const APP_NAME = 'TaskHub'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título da aba do navegador. */
    title?: string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      // Provisória: dá lugar ao dashboard na Etapa 3.
      path: '/',
      name: 'home',
      component: () => import('@/views/SetupView.vue'),
      meta: { title: 'Início' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Página não encontrada' },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
})

export default router
