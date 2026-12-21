import { ApiError } from '@/lib/api-error'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { simulateLatency } from '@/mocks/simulate-latency'
import { findActiveAccount } from './auth.mock'

// Respuestas de `usuarios/*` de la recuperación, con la forma del backend (contracts/api.md). El link de
// demostración es /restablecer-contrasena?token=demo-reset&email=<email con cuenta>.

const DEMO_TOKEN = 'demo-reset'
// La contraseña de demostración es la actual de todas las cuentas: guardarla da «igual a la actual».
const CURRENT_PASSWORD = 'Seeker2026demo'

// Solo en memoria: al recargar, `demo-reset` vuelve a servir (FR-025).
let isDemoTokenRevoked = false

/** Espera como la red y falla si el navegador está sin conexión. */
async function simulateRequest() {
  await simulateLatency()
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
}

/** Igual que el backend: un 422 con texto si el link no sirve. @param {{ email: string, token: string }} link */
function assertValidLink({ email, token }) {
  const account = findActiveAccount(email ?? '')
  if (!account) mockError(422, 'El enlace no es válido o ya fue utilizado.')
  if (token !== DEMO_TOKEN || isDemoTokenRevoked) mockError(422, 'El enlace no es válido.')
}

/**
 * Igual que `POST usuarios/forgot-password`: 200 siempre, exista o no la cuenta. Pedir otro link anula el
 * anterior, también `demo-reset` hasta recargar.
 * @param {{ email: string, origin: 'portal' }} request
 */
export async function requestRecoveryLink({ email }) {
  await simulateRequest()
  if (findActiveAccount(email)?.failsWith === 'network') throw new ApiError({ code: 'NETWORK_ERROR' })
  isDemoTokenRevoked = true
  return mockResponse('Si el email existe, recibirás un enlace para restablecer tu contraseña.')
}

/** Igual que `POST usuarios/verify-reset-token`. @param {{ email: string, token: string }} link */
export async function verifyResetLink(link) {
  await simulateRequest()
  assertValidLink(link)
  return mockResponse('Token válido.')
}

/**
 * Igual que `POST usuarios/reset-password`. No guarda la contraseña: se sigue ingresando con la de
 * demostración, y el link queda usado hasta recargar.
 * @param {{ email: string, token: string, password: string, password_confirmation: string }} change
 */
export async function resetPassword(change) {
  await simulateRequest()
  assertValidLink(change)
  if (change.password === CURRENT_PASSWORD) mockError(422, 'La nueva contraseña no puede ser igual a la actual.')
  isDemoTokenRevoked = true
  return mockResponse('Tu contraseña fue actualizada correctamente.')
}

/** Sin uso: el backend ya no verifica códigos. La conserva el api para useVerifyRecoveryCode.js. */
export async function verifyRecoveryCode() {
  await simulateRequest()
  throw new ApiError({ code: 'RECOVERY_CODE_EXPIRED', status: 410 })
}
