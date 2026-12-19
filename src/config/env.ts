/**
 * Configuração lida das variáveis de ambiente do Vite, validada uma única vez na carga.
 * O resto da aplicação importa daqui, nunca de `import.meta.env` diretamente.
 */
function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]?.trim()

  if (!value) {
    throw new Error(`Variável de ambiente ${name} não definida. Veja .env.example.`)
  }

  return value
}

export const env = {
  /** Sem barra final, para concatenar rotas sem duplicar separadores. */
  apiBaseUrl: required('VITE_API_BASE_URL').replace(/\/+$/, ''),
} as const
