import { ApiError } from '@/lib/api-error'
import { apiClient } from '@/lib/api-client'

// Contrato del backend: specs/001-portal-access/contracts/api.md. Son los endpoints de siempre de Seeker;
// el link del email vale 60 minutos y lleva a /restablecer-contrasena?token=…&email=….

/** El backend no manda `codigo` en estos 422: «igual a la actual» se distingue por su texto (D30). */
const PASSWORD_SAME_TEXT = /igual a la actual/i

/**
 * Traduce un 422 de la recuperación: un texto es el link que no sirve, salvo «igual a la actual» al guardar;
 * un error en `token` o `email` también es el link. Los demás errores siguen igual.
 * @param {unknown} error
 * @param {{ canBeSamePassword?: boolean }} [options]
 * @returns {unknown}
 */
function toRecoveryError(error, { canBeSamePassword = false } = {}) {
  if (!(error instanceof ApiError) || error.status !== 422) return error
  const { backendMessage, fieldErrors } = error
  if (canBeSamePassword && backendMessage && PASSWORD_SAME_TEXT.test(backendMessage)) {
    return new ApiError({ code: 'PASSWORD_SAME', status: 422 })
  }
  if (backendMessage || fieldErrors?.token || fieldErrors?.email) {
    return new ApiError({ code: 'RESET_LINK_INVALID', status: 422 })
  }
  return error
}

/**
 * Pide el link o lo reenvía. Responde igual exista o no la cuenta; pedir otro anula el anterior.
 * @param {{ email: string }} request
 * @returns {Promise<void>}
 */
export async function requestRecoveryLink({ email }) {
  const request = { email, origin: 'portal' }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/password-recovery.mock')
    await mock.requestRecoveryLink(request)
    return
  }
  await apiClient.post('/usuarios/forgot-password', request)
}

/**
 * Comprueba el link al abrirlo (FR-031). Si no sirve, falla con `RESET_LINK_INVALID`.
 * @param {import('../schemas/password-recovery.schema').ResetLink} link
 * @returns {Promise<true>}
 */
export async function verifyResetLink(link) {
  try {
    if (import.meta.env.VITE_USE_MOCKS === 'true') {
      const mock = await import('../mocks/password-recovery.mock')
      await mock.verifyResetLink(link)
    } else {
      await apiClient.post('/usuarios/verify-reset-token', link)
    }
    return true
  } catch (error) {
    throw toRecoveryError(error)
  }
}

/**
 * Guarda la contraseña nueva. Falla con `PASSWORD_SAME` (FR-034) o `RESET_LINK_INVALID` (FR-032).
 * @param {import('../schemas/password-recovery.schema').ResetLink
 *   & import('../schemas/password-recovery.schema').RecoveryPasswordForm} change
 * @returns {Promise<void>}
 */
export async function resetPassword(change) {
  try {
    if (import.meta.env.VITE_USE_MOCKS === 'true') {
      const mock = await import('../mocks/password-recovery.mock')
      await mock.resetPassword(change)
    } else {
      await apiClient.post('/usuarios/reset-password', change)
    }
  } catch (error) {
    throw toRecoveryError(error, { canBeSamePassword: true })
  }
}

/**
 * Sin uso desde que el backend manda un link (2026-12-21): la conserva useVerifyRecoveryCode.js.
 * @param {{ email: string, code: string }} verification
 * @returns {Promise<import('../schemas/password-recovery.schema').RecoveryGrant>}
 */
export async function verifyRecoveryCode(verification) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/password-recovery.mock')
    return mock.verifyRecoveryCode(verification)
  }
  const { data } = await apiClient.post('/auth/password-recovery/verify', verification)
  return data
}
