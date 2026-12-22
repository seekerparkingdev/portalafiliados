import { z } from 'zod'

// Respuestas con los nombres del backend: specs/008-account-team/data-model.md ("Formas reales"). Zod descarta los
// campos que no están aquí; en los mocks, `parseExact` los rechaza. Los datos de la empresa usan el esquema
// compartido con Pagos, `src/utils/payout-data.schema.js`.

export const ROLES = ['admin', 'finance', 'read']
/** En el orden de la tabla (FR-014). */
export const MEMBER_STATUSES = ['active', 'pending', 'expired', 'disabled']

export const teamRowSchema = z.object({
  id: z.number().int(),
  user: z.object({
    id: z.number().int(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    email: z.string().min(1),
  }),
  role: z.enum(ROLES),
  status: z.enum(MEMBER_STATUSES),
})

export const teamSchema = z.array(teamRowSchema)

export const notificationPreferencesSchema = z.object({
  weekly_summary: z.boolean(),
  payment_alerts: z.boolean(),
  expiring_links: z.boolean(),
})

/** Invitar: nombre, email y rol (FR-015). */
export const inviteFormSchema = z.object({
  name: z.string().trim().min(1, 'Escribí el nombre.').max(80, 'Escribí el nombre.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Escribí un email válido.')),
  role: z.enum(ROLES, 'Elegí un rol.'),
})

/** @typedef {'admin' | 'finance' | 'read'} Role */

/** @typedef {'active' | 'pending' | 'expired' | 'disabled'} MemberStatus */

/** Persona del equipo como la entrega el backend. @typedef {import('zod').infer<typeof teamRowSchema>} TeamRow */

/**
 * Persona del equipo como la muestra la pantalla.
 * @typedef {Object} TeamMember
 * @property {number} id El del vínculo con el afiliado, no el del usuario.
 * @property {string} name
 * @property {string} email
 * @property {Role} role
 * @property {MemberStatus} status
 * @property {boolean} isCurrentUser
 */

/**
 * Avisos por email de la persona en el afiliado.
 * @typedef {Object} NotificationPreferences
 * @property {boolean} weekly_summary
 * @property {boolean} payment_alerts
 * @property {boolean} expiring_links
 */

/** @typedef {{ name: string, email: string, role: Role }} InviteForm */
