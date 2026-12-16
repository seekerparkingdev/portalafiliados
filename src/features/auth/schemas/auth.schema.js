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

/** Roles: Admin, Finanzas y Lectura. */
export const membershipSchema = z.object({
  affiliateId: z.string(),
  affiliateName: z.string(),
  role: z.enum(['admin', 'finance', 'viewer']),
})

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  memberships: z.array(membershipSchema),
})

/**
 * @typedef {Object} LoginForm
 * @property {string} email
 * @property {string} password
 * @property {boolean} remember
 */

/**
 * @typedef {Object} Membership
 * @property {string} affiliateId
 * @property {string} affiliateName
 * @property {'admin' | 'finance' | 'viewer'} role
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {Membership[]} memberships
 */
