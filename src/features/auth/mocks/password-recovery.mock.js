import { ApiError } from '@/lib/api-error'
import { simulateLatency } from '@/mocks/simulate-latency'
import { recoveryGrantSchema } from '../schemas/password-recovery.schema'
import { clearLoginLock, findActiveAccount } from './auth.mock'

const DEMO_CODE = '482913'
const MAX_FAILED_ATTEMPTS = 5
const VALIDITY_MS = 10 * 60 * 1000

// Solo en memoria: al recargar se empieza de nuevo (FR-025).
/** @type {{ email: string, expiresAt: number, failedAttempts: number } | null} */
let sentCode = null
/** @type {{ resetToken: string, email: string, expiresAt: number } | null} */
let grant = null

const createExpiredError = () => new ApiError({ code: 'RECOVERY_CODE_EXPIRED', status: 410 })

/** Espera como la red y falla si el navegador está sin conexión. */
async function simulateRequest() {
  await simulateLatency()
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
}

/**
 * Responde igual exista o no la cuenta. Cada envío anula el código anterior.
 * @param {{ email: string }} request
 */
export async function requestRecoveryCode({ email }) {
  await simulateRequest()

  const account = findActiveAccount(email)
  if (account?.failsWith) throw new ApiError(account.failsWith)

  sentCode = { email, expiresAt: Date.now() + VALIDITY_MS, failedAttempts: 0 }
  grant = null
}

/**
 * @param {{ email: string, code: string }} verification
 * @returns {Promise<import('../schemas/password-recovery.schema').RecoveryGrant>}
 */
export async function verifyRecoveryCode({ email, code }) {
  await simulateRequest()

  if (sentCode?.email !== email || Date.now() > sentCode.expiresAt) throw createExpiredError()

  if (code !== DEMO_CODE || !findActiveAccount(email)) {
    sentCode.failedAttempts += 1
    if (sentCode.failedAttempts < MAX_FAILED_ATTEMPTS) {
      throw new ApiError({ code: 'RECOVERY_CODE_INVALID', status: 400 })
    }
    sentCode = null
    throw createExpiredError()
  }

  sentCode = null
  grant = {
    resetToken: `mock-reset:${Date.now()}`,
    email,
    expiresAt: Date.now() + VALIDITY_MS,
  }
  return recoveryGrantSchema.parse({ resetToken: grant.resetToken })
}

/**
 * No guarda la contraseña: se sigue ingresando con la de demostración.
 * @param {{ resetToken: string, password: string }} change
 */
export async function resetPassword({ resetToken }) {
  await simulateRequest()

  if (grant?.resetToken !== resetToken || Date.now() > grant.expiresAt) throw createExpiredError()

  clearLoginLock(grant.email)
  grant = null
}
