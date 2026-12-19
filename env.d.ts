/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da API, relativa (via proxy) ou absoluta. Ex.: /api/v1 */
  readonly VITE_API_BASE_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
