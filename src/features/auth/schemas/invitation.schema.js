import { z } from 'zod'
import { membershipSchema } from './auth.schema'

const MIN_PASSWORD_LENGTH = 10

// Solo una invitación vigente trae datos del afiliado y del correo.
export const invitationSchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('valid'),
    email: z.email(),
    ...membershipSchema.shape,
    hasSeekerAccount: z.boolean(),
    requiresPayoutData: z.boolean(),
  }),
  z.object({ status: z.enum(['expired', 'used', 'invalid']) }),
])

export const passwordStepSchema = z
  .object({
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, 'Usá al menos 10 caracteres')
      .regex(/^(?=.*\p{L})(?=.*\d)/u, 'Combiná letras y números'),
    passwordConfirmation: z.string(),
    acceptedTerms: z.literal(true, {
      error: 'Tenés que aceptar los términos para continuar',
    }),
  })
  .refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: 'Las contraseñas no coinciden',
    // Se comprueba aunque otro campo tenga errores, para mostrarlos todos juntos.
    when: () => true,
  })

/**
 * @typedef {Object} ValidInvitation
 * @property {'valid'} status
 * @property {string} email
 * @property {string} affiliateId
 * @property {string} affiliateName
 * @property {'admin' | 'finance' | 'viewer'} role
 * @property {boolean} hasSeekerAccount
 * @property {boolean} requiresPayoutData
 */

/** @typedef {ValidInvitation | { status: 'expired' | 'used' | 'invalid' }} Invitation */

/**
 * @typedef {Object} PasswordStepForm
 * @property {string} password
 * @property {string} passwordConfirmation
 * @property {true} acceptedTerms
 */
