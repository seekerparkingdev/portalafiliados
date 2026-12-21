import { z } from 'zod'

// Contrato: specs/008-account-team/data-model.md. Zod descarta los campos que no están aquí; en los mocks,
// `parseExact` los rechaza. Nunca llegan porcentajes, bases ni forma de cálculo de la comisión (FR-024),
// ni la cuenta completa (FR-007).

const dateTimeSchema = z.iso.datetime({ offset: true })
const nullableText = z.string().min(1).nullable()

export const ROLES = ['admin', 'finance', 'viewer']
export const MEMBER_STATUSES = ['active', 'invitation_pending', 'invitation_expired', 'deactivated']

/** Misma forma que la cuenta de cobro de Pagos (spec 007), siempre enmascarada (research D4). */
const payoutAccountSchema = z
  .object({
    status: z.enum(['pending', 'active', 'awaiting_confirmation', 'on_hold']),
    kind: z.enum(['clabe', 'cbu']),
    lastDigits: z.string().regex(/^\d{4}$/).nullable(),
    holdUntil: dateTimeSchema.nullable(),
  })
  .refine(({ status, lastDigits }) => (status === 'pending') === (lastDigits === null), {
    message: 'Sin cuenta solo con pending',
  })

export const companySchema = z
  .object({
    legalName: nullableText,
    taxId: nullableText,
    taxRegime: nullableText,
    taxCertificateName: nullableText,
    account: payoutAccountSchema,
  })
  .superRefine((company, context) => {
    const isPending = company.account.status === 'pending'
    for (const key of ['legalName', 'taxId', 'taxRegime', 'taxCertificateName']) {
      if ((company[key] === null) !== isPending) {
        context.addIssue({
          code: 'custom',
          path: [key],
          message: 'Con pending, los datos fiscales son null; con otro estado, ninguno es null',
        })
      }
    }
  })

export const teamMemberSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(ROLES),
  status: z.enum(MEMBER_STATUSES),
  isCurrentUser: z.boolean(),
})

export const teamSchema = z
  .object({ items: z.array(teamMemberSchema) })
  .superRefine(({ items }, context) => {
    if (new Set(items.map(({ id }) => id)).size !== items.length) {
      context.addIssue({ code: 'custom', message: 'Ids únicos' })
    }
    if (new Set(items.map(({ email }) => email.toLowerCase())).size !== items.length) {
      context.addIssue({ code: 'custom', message: 'Emails únicos sin distinguir mayúsculas' })
    }
    const current = items.filter(({ isCurrentUser }) => isCurrentUser)
    if (current.length > 1 || current.some(({ status }) => status !== 'active')) {
      context.addIssue({ code: 'custom', message: 'isCurrentUser en una sola fila, siempre active' })
    }
  })

export const notificationPreferencesSchema = z.object({
  weeklySummary: z.boolean(),
  paymentAlerts: z.boolean(),
  expiringLinks: z.boolean(),
})

/** Invitar: nombre, email y rol (FR-015). */
export const inviteFormSchema = z.object({
  name: z.string().trim().min(1, 'Escribí el nombre.').max(80, 'Escribí el nombre.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Escribí un email válido.')),
  role: z.enum(ROLES, 'Elegí un rol.'),
})

/**
 * @typedef {'admin' | 'finance' | 'viewer'} Role
 */

/**
 * @typedef {'active' | 'invitation_pending' | 'invitation_expired' | 'deactivated'} MemberStatus
 */

/**
 * Cuenta de cobro, siempre enmascarada.
 * @typedef {Object} PayoutAccount
 * @property {'pending' | 'active' | 'awaiting_confirmation' | 'on_hold'} status
 * @property {'clabe' | 'cbu'} kind
 * @property {string | null} lastDigits
 * @property {string | null} holdUntil Fecha y hora hasta la que los pagos quedan en espera.
 */

/**
 * Datos de la empresa y cobro. Con la cuenta `pending`, los datos fiscales son null.
 * @typedef {Object} Company
 * @property {string | null} legalName
 * @property {string | null} taxId RFC o CUIT tal como lo entrega el servidor.
 * @property {string | null} taxRegime Código del régimen (México) o de la condición frente al IVA (Argentina).
 * @property {string | null} taxCertificateName
 * @property {PayoutAccount} account
 */

/**
 * @typedef {Object} TeamMember
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {Role} role
 * @property {MemberStatus} status
 * @property {boolean} isCurrentUser
 */

/**
 * Equipo ya ordenado por el servidor (research D8).
 * @typedef {{ items: TeamMember[] }} Team
 */

/**
 * Avisos por email de la persona en el afiliado.
 * @typedef {Object} NotificationPreferences
 * @property {boolean} weeklySummary
 * @property {boolean} paymentAlerts
 * @property {boolean} expiringLinks
 */

/** @typedef {keyof NotificationPreferences} NotificationKey */

/** @typedef {{ name: string, email: string, role: Role }} InviteForm */
