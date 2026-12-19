import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import { authGuard } from './guards'

const APP_NAME = 'TaskHub'

declare module 'vue-router' {
  interface RouteMeta {
    /** Título da aba do navegador e da trilha de navegação. */
    title?: string
    /** Exige sessão; sem ela, leva ao login. */
    requiresAuth?: boolean
    /** Só para quem não está autenticado (login, cadastro); com sessão, leva ao dashboard. */
    guestOnly?: boolean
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
    component: () => import('@/modules/dashboard/views/DashboardView.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    // Grupo sem componente: a listagem é a filha de caminho vazio, e por isso o item "Projetos"
    // do menu continua ativo nos detalhes. O título fica só no grupo, para a trilha não repetir.
    path: 'projects',
    meta: { title: 'Projetos' },
    children: [
      {
        path: '',
        name: 'projects',
        component: () => import('@/modules/projects/views/ProjectListView.vue'),
      },
      {
        path: ':id',
        name: 'project-detail',
        component: () => import('@/modules/projects/views/ProjectDetailView.vue'),
        props: true,
        meta: { title: 'Detalhes' },
      },
    ],
  },
  {
    path: 'tasks',
    name: 'tasks',
    component: () => import('@/modules/tasks/views/TaskListView.vue'),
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
      meta: { requiresAuth: true },
      children: appRoutes,
    },
    {
      path: '/',
      component: () => import('@/layouts/AuthLayout.vue'),
      meta: { guestOnly: true },
      children: [
        {
          path: 'login',
          name: 'login',
          component: () => import('@/modules/auth/views/LoginView.vue'),
          meta: { title: 'Entrar' },
        },
        {
          path: 'register',
          name: 'register',
          component: () => import('@/modules/auth/views/RegisterView.vue'),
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

router.beforeEach(authGuard)

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${APP_NAME}` : APP_NAME
})

export default router
