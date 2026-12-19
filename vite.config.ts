import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Prefixo vazio: lê também variáveis sem VITE_, que ficam só no servidor de desenvolvimento e
  // nunca entram no bundle do navegador.
  const env = loadEnv(mode, process.cwd(), '')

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
      // A API não habilita CORS. Em desenvolvimento, o Vite repassa /api para ela e o navegador
      // enxerga uma única origem.
      proxy: env.API_PROXY_TARGET
        ? { '/api': { target: env.API_PROXY_TARGET, changeOrigin: true } }
        : undefined,
    },
  }
})
