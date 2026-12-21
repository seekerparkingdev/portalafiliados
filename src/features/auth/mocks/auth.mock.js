import { ApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'
import { mockError, mockResponse } from '@/mocks/backend-response'
import {
  createMockToken,
  getMockMemberships,
  MOCK_ACCOUNTS as ACCOUNTS,
  resetMockSessionChanges,
} from '@/mocks/accounts'
import { simulateLatency } from '@/mocks/simulate-latency'
import { hasLostAccess } from './affiliate-access.mock'
import { readMockState } from './mock-state'

// Las cuentas simuladas están en src/mocks/accounts.js: también las usan Pagos y Cuenta.
export { createMockToken }

const DEMO_PASSWORD = 'Seeker2026demo'

/**
 * Cuenta que ya puede ingresar; una invitación sin activar todavía no cuenta.
 * @param {string} email
 */
export function findActiveAccount(email) {
  const account = ACCOUNTS.find(({ user }) => user.email === email.toLowerCase())
  const isPending =
    account?.invitation && !readMockState().usedInvitations.includes(account.invitation)
  return isPending ? undefined : account
}

/**
 * Igual que `POST login`: responde `{ message, token }` sin envoltorio. Sin bloqueo por intentos.
 * @param {{ email: string, password: string }} credentials
 */
export async function login({ email, password }) {
  await simulateLatency()

  const account = findActiveAccount(email)
  if (account?.failsWith === 'network') throw new ApiError({ code: 'NETWORK_ERROR' })
  if (!account || password !== DEMO_PASSWORD) mockError(401, 'Contraseña incorrecta')
  if (account.failsWith) mockError(account.failsWith.status, account.failsWith.data, account.failsWith.codigo)

  resetMockSessionChanges()
  return { data: { message: 'Ha ingresado correctamente', token: createMockToken(account.user.id) } }
}

export async function logout() {
  resetMockSessionChanges()
  await simulateLatency()
}

/** Igual que `GET portal-afiliados/afiliados`. */
export async function getAffiliates() {
  await simulateLatency()

  const { token, endSession } = useSessionStore.getState()
  const account = ACCOUNTS.find(({ user }) => token === createMockToken(user.id))

  if (!account) {
    // Igual que el interceptor de apiClient ante un 401 con sesión iniciada.
    if (token) endSession()
    mockError(401, 'Token inválido')
  }

  // Con los roles que cambiaron en esta pestaña (spec 008, "Permiso quitado").
  return mockResponse(
    getMockMemberships(account)
      .filter(({ id }) => !hasLostAccess(id))
      .map((membership) => ({ ...membership, user: account.user })),
  )
}
