/**
 * Limites de campo espelhados do domínio da TaskHub API (constantes *MaxLength e validadores).
 * A API continua sendo a fonte da verdade; estes valores só antecipam o erro no formulário.
 */
export const limits = {
  user: { nameMax: 150, emailMax: 254, passwordMin: 8, passwordMax: 128 },
  project: { nameMax: 150, descriptionMax: 2000 },
  task: { titleMax: 200, descriptionMax: 4000 },
} as const
