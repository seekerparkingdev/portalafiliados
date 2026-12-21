import { z } from 'zod'

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Ingresá tu email.')
    .pipe(z.email('Revisá el formato del email')),
  password: z.string().min(1, 'Ingresá tu contraseña'),
  remember: z.boolean(),
})

/** Roles del backend: Admin, Finanzas y Lectura. */
export const roleSchema = z.enum(['admin', 'finance', 'read'])

/** Respuesta de `POST login`, sin el envoltorio `{ status, data, codigo }`. */
export const loginResponseSchema = z.object({
  message: z.string(),
  token: z.string().min(1),
})

/** Persona de la sesión, igual en la lista de afiliados y en `me`. */
export const sessionUserSchema = z.object({
  id: z.number().int(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  email: z.email(),
})

/** Lista de `GET portal-afiliados/afiliados`. */
export const affiliateListSchema = z.array(
  z.object({
    id: z.number().int(),
    name: z.string().min(1),
    role: roleSchema,
    paused: z.boolean(),
    user: sessionUserSchema,
  }),
)

/**
 * @typedef {Object} LoginForm
 * @property {string} email
 * @property {string} password
 * @property {boolean} remember
 */

/** @typedef {'admin' | 'finance' | 'read'} Role */

/**
 * @typedef {Object} SessionUser
 * @property {number} id
 * @property {string | null} first_name
 * @property {string | null} last_name
 * @property {string} email
 */

/**
 * Afiliado al que pertenece la persona, con su rol en él.
 * @typedef {Object} AffiliateListItem
 * @property {number} id
 * @property {string} name
 * @property {Role} role
 * @property {boolean} paused
 * @property {SessionUser} user
 */
