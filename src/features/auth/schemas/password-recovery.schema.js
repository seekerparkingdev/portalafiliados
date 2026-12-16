import { z } from 'zod'
import { loginFormSchema } from './auth.schema'
import { newPasswordSchema } from './password.schema'

export const recoveryEmailSchema = loginFormSchema.pick({ email: true })

export const recoveryCodeSchema = z.object({
  code: z
    .string()
    .transform((code) => code.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/)),
})

export const recoveryPasswordSchema = z
  .object({ password: newPasswordSchema, passwordConfirmation: z.string() })
  .refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
    path: ['passwordConfirmation'],
    error: 'Las contraseñas no coinciden',
    // Se comprueba aunque la contraseña todavía no cumpla los requisitos.
    when: () => true,
  })

/** Permiso temporal para cambiar la contraseña; lo entrega la verificación del código. */
export const recoveryGrantSchema = z.object({ resetToken: z.string() })

/** @typedef {{ email: string }} RecoveryEmailForm */
/** @typedef {{ code: string }} RecoveryCodeForm */
/** @typedef {{ password: string, passwordConfirmation: string }} RecoveryPasswordForm */
/** @typedef {{ resetToken: string }} RecoveryGrant */
