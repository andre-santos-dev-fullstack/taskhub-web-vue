import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Prefixo vazio: lê também variáveis sem VITE_, que ficam só nos servidores locais do Vite e
  // nunca entram no bundle do navegador.
  const env = loadEnv(mode, process.cwd(), '')

  // A API não habilita CORS. Localmente, o Vite repassa /api para ela e o navegador enxerga uma
  // única origem. Vale para `vite` (dev) e `vite preview` (build de produção servido localmente),
  // por isso API_PROXY_TARGET fica no .env, carregado em todos os modos.
  const proxy = env.API_PROXY_TARGET
    ? { '/api': { target: env.API_PROXY_TARGET, changeOrigin: true } }
    : undefined

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    css: {
      preprocessorOptions: {
        scss: {
          // O Bootstrap 5.3 ainda usa @import e funções globais do Sass; os avisos são dele, não
          // do nosso código. Os do nosso código continuam aparecendo.
          quietDeps: true,
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
        },
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy,
    },
    preview: {
      port: 4173,
      proxy,
    },
  }
})
