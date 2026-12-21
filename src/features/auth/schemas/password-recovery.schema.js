import { z } from 'zod'
import { loginFormSchema } from './auth.schema'
import { newPasswordSchema } from './password.schema'

/** Pedido del link: `{ email }` (FR-029). */
export const recoveryEmailSchema = loginFormSchema.pick({ email: true })

// Sin uso desde que el backend manda un link (2026-12-21): lo importa RecoveryCodeStep.jsx, que se conserva.
export const recoveryCodeSchema = z.object({
  code: z
    .string()
    .transform((code) => code.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/)),
})

/** Contraseña nueva desde el link, con los nombres del backend y la regla de FR-013. */
export const recoveryPasswordSchema = z
  .object({ password: newPasswordSchema, password_confirmation: z.string() })
  .refine(({ password, password_confirmation }) => password === password_confirmation, {
    path: ['password_confirmation'],
    error: 'Las contraseñas no coinciden',
    // Se comprueba aunque la contraseña todavía no cumpla los requisitos.
    when: () => true,
  })

/** Permiso de la verificación del código. Sin uso: lo conserva useVerifyRecoveryCode.js. */
export const recoveryGrantSchema = z.object({ resetToken: z.string() })

/** @typedef {{ email: string }} RecoveryEmailForm */
/** @typedef {{ code: string }} RecoveryCodeForm */
/** @typedef {{ password: string, password_confirmation: string }} RecoveryPasswordForm */
/** Token y email del link de recuperación: no se guardan ni se registran (FR-025). @typedef {{ email: string, token: string }} ResetLink */
/** @typedef {{ resetToken: string }} RecoveryGrant */
