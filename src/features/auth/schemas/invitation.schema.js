import { z } from 'zod'
import { roleSchema } from './auth.schema'
import { newPasswordSchema } from './password.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md

/** Respuesta de `POST afiliados-invitaciones/validar`: solo llega con una invitación vigente. */
export const invitationSchema = z.object({
  email: z.email(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  phone: z.string().nullable(),
  affiliate: z.object({ id: z.number().int(), name: z.string().min(1) }),
  role: roleSchema,
  needs_password: z.boolean(),
  status: z.enum(['pending', 'active']),
  expires_at: z.string(),
  asks_billing_data: z.boolean(),
  legal_name: z.string().nullable(),
  tax_id: z.string().nullable(),
})

/** Respuesta de `POST afiliados-invitaciones/activar`: la invitación y la sesión, o `null` si va al ingreso. */
export const activationResponseSchema = invitationSchema.extend({ token: z.string().min(1).nullable() })

export const passwordStepSchema = z
  .object({
    password: newPasswordSchema,
    password_confirmation: z.string(),
    accepts_terms: z.literal(true, {
      error: 'Tenés que aceptar los términos para continuar',
    }),
  })
  .refine(({ password, password_confirmation }) => password === password_confirmation, {
    path: ['password_confirmation'],
    error: 'Las contraseñas no coinciden',
    // Se comprueba aunque otro campo tenga errores, para mostrarlos todos juntos.
    when: () => true,
  })

/**
 * Texto del portal para cada campo que el backend puede rechazar al activar (422). El backend solo exige 8
 * caracteres y que las contraseñas coincidan; su texto no se muestra.
 */
export const PASSWORD_STEP_FIELD_MESSAGES = {
  password: 'Usá al menos 8 caracteres',
  password_confirmation: 'Las contraseñas no coinciden',
  accepts_terms: 'Tenés que aceptar los términos para continuar',
}

/** @typedef {import('zod').infer<typeof invitationSchema>} Invitation */

/** @typedef {import('zod').infer<typeof activationResponseSchema>} ActivationResponse */

/**
 * Lo que la pantalla sabe del enlace: vigente con su invitación, o el motivo por el que no sirve.
 * @typedef {{ status: 'valid', invitation: Invitation } | { status: 'expired' | 'used' | 'invalid' }} InvitationLookup
 */

/**
 * @typedef {Object} PasswordStepForm
 * @property {string} password
 * @property {string} password_confirmation
 * @property {true} accepts_terms
 */
