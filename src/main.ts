import './assets/styles/main.scss'
import '@fontsource-variable/inter'

import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import { useAuthStore } from './modules/auth/stores/authStore'
import router from './router'
import { setSessionExpiredHandler } from './services/interceptors'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Sessão expirada (JWT vencido ou 401 da API): a store limpa e avisa; aqui se decide a navegação,
// voltando ao login com a página atual como destino depois de entrar de novo.
const auth = useAuthStore()
auth.onSessionExpired(() => {
  const current = router.currentRoute.value
  void router.push({ name: 'login', query: { redirect: current.fullPath } })
})
setSessionExpiredHandler(() => auth.expireSession())

app.mount('#app')
