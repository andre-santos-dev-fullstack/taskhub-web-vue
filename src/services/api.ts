import axios from 'axios'

import { env } from '@/config/env'

import { installInterceptors } from './interceptors'

/**
 * Instância única do Axios. Os serviços de cada módulo (auth, projects, tasks, profile) a
 * importam; componentes nunca fazem chamadas HTTP diretamente.
 */
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { Accept: 'application/json, application/problem+json' },
})

installInterceptors(api)
