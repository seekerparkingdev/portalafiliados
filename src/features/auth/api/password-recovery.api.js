import { apiClient } from '@/lib/api-client'

// Contrato propuesto: specs/001-portal-access/contracts/api.md

/**
 * Pide un código o lo reenvía. Responde igual exista o no la cuenta.
 * @param {{ email: string }} request
 * @returns {Promise<void>}
 */
export async function requestRecoveryCode(request) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/password-recovery.mock')
    return mock.requestRecoveryCode(request)
  }
  await apiClient.post('/auth/password-recovery', request)
}

/**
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

/**
 * @param {{ resetToken: string, password: string }} change
 * @returns {Promise<void>}
 */
export async function resetPassword(change) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/password-recovery.mock')
    return mock.resetPassword(change)
  }
  await apiClient.post('/auth/password-recovery/reset', change)
}
