import { z } from 'zod'

const MIN_PASSWORD_LENGTH = 8

/**
 * @typedef {Object} PasswordRequirement
 * @property {string} id
 * @property {string} label Texto de la lista de requisitos.
 * @property {string} message Error si no se cumple.
 * @property {(password: string) => boolean} isMet
 */

/**
 * Única definición de la regla: la usan la activación y la recuperación (FR-013).
 * @type {PasswordRequirement[]}
 */
export const PASSWORD_REQUIREMENTS = [
  {
    id: 'length',
    label: 'Mínimo 8 caracteres.',
    message: 'Usá al menos 8 caracteres',
    isMet: (password) => password.length >= MIN_PASSWORD_LENGTH,
  },
  {
    id: 'letters-and-numbers',
    label: 'Debe incluir letras y números',
    message: 'Combiná letras y números',
    isMet: (password) => /\p{L}/u.test(password) && /\d/.test(password),
  },
  {
    id: 'upper-and-lower-case',
    label: 'Debe incluir mayúsculas y minúsculas',
    message: 'Combiná mayúsculas y minúsculas',
    isMet: (password) => /\p{Lu}/u.test(password) && /\p{Ll}/u.test(password),
  },
]

export const newPasswordSchema = PASSWORD_REQUIREMENTS.reduce(
  (schema, { isMet, message }) => schema.refine(isMet, message),
  z.string(),
)
