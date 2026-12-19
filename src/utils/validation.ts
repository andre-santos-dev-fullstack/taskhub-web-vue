/**
 * Validação de formulários: regras puras que devolvem a mensagem de erro ou null.
 * Antecipa no navegador as regras da API; o servidor valida de novo e os erros dele são
 * mesclados nos mesmos campos (veja `fieldErrorsFromApi`).
 */
export type Rule = (value: string) => string | null

export type FieldErrors<T> = Partial<Record<keyof T & string, string>>

export type Schema<T> = Partial<Record<keyof T & string, Rule[]>>

export const rules = {
  required:
    (message = 'Campo obrigatório.'): Rule =>
    (value) =>
      value.trim() ? null : message,

  maxLength:
    (max: number): Rule =>
    (value) =>
      value.length <= max ? null : `Use no máximo ${max} caracteres.`,

  minLength:
    (min: number): Rule =>
    (value) =>
      value.length >= min ? null : `Use ao menos ${min} caracteres.`,

  // Mesma regra estrutural do domínio: um único @, com texto antes e depois.
  email:
    (message = 'Informe um e-mail válido.'): Rule =>
    (value) =>
      /^[^\s@]+@[^\s@]+$/.test(value.trim()) ? null : message,

  pattern:
    (regex: RegExp, message: string): Rule =>
    (value) =>
      regex.test(value) ? null : message,
}

/** Aplica as regras de cada campo; para no primeiro erro de cada um. */
export function validate<T extends Record<keyof T, string>>(
  values: T,
  schema: Schema<T>,
): FieldErrors<T> {
  const errors: FieldErrors<T> = {}

  for (const field of Object.keys(schema) as (keyof T & string)[]) {
    for (const rule of schema[field] ?? []) {
      const message = rule(values[field])
      if (message) {
        errors[field] = message
        break
      }
    }
  }

  return errors
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean)
}

/**
 * Converte os erros por campo da API (chaves em camelCase, várias mensagens) para o formato do
 * formulário, considerando só os campos que ele exibe.
 */
export function fieldErrorsFromApi<T>(
  apiErrors: Readonly<Record<string, string[]>>,
  fields: readonly (keyof T & string)[],
): FieldErrors<T> {
  const errors: FieldErrors<T> = {}

  for (const field of fields) {
    const messages = apiErrors[field]
    if (messages?.length) errors[field] = messages.join(' ')
  }

  return errors
}
