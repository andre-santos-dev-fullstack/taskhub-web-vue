import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const APP_NAME = 'TaskHub'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título da aba do navegador e da trilha de navegação. */
    title?: string
  }
}

// Provisória: as rotas apontam para PlaceholderView até a etapa de cada tela (prop `stage`).
const PlaceholderView = () => import('@/views/PlaceholderView.vue')

const appRoutes: RouteRecordRaw[] = [
  // Caminho próprio, e não vazio: uma rota filha de caminho vazio fica "ativa" no menu junto com
  // todas as irmãs.
  { path: '', redirect: { name: 'dashboard' } },
  {
    path: 'dashboard',
    name: 'dashboard',
    component: PlaceholderView,
    props: { stage: 3 },
    meta: { title: 'Dashboard' },
  },
  {
    path: 'projects',
    name: 'projects',
    component: PlaceholderView,
    props: { stage: 4 },
    meta: { title: 'Projetos' },
  },
  {
    path: 'tasks',
    name: 'tasks',
    component: PlaceholderView,
    props: { stage: 5 },
    meta: { title: 'Tarefas' },
  },
  {
    path: 'profile',
    name: 'profile',
    component: PlaceholderView,
    props: { stage: 6 },
    meta: { title: 'Perfil' },
  },
]

// Vitrine de componentes: só no servidor de desenvolvimento, fora do build de produção.
if (import.meta.env.DEV) {
  appRoutes.push({
    path: 'dev/ui',
    name: 'dev-ui',
    component: () => import('@/views/dev/UiShowcaseView.vue'),
    meta: { title: 'Componentes' },
  })
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      children: appRoutes,
    },
    {
      path: '/',
      component: () => import('@/layouts/AuthLayout.vue'),
      children: [
        {
          path: 'login',
          name: 'login',
          component: PlaceholderView,
          props: { stage: 2 },
          meta: { title: 'Entrar' },
        },
        {
          path: 'register',
          name: 'register',
          component: PlaceholderView,
          props: { stage: 2 },
          meta: { title: 'Criar conta' },
        },
      ],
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
