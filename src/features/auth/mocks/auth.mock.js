import { ApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'
import { createMockMembership, PANEL_AFFILIATE_IDS } from '@/mocks/affiliates'
import { simulateLatency } from '@/mocks/simulate-latency'
import { hasLostAccess } from './affiliate-access.mock'
import { readMockState, updateMockState } from './mock-state'
import { userSchema } from '../schemas/auth.schema'

const DEMO_PASSWORD = 'Seeker2026demo'
const TOKEN_PREFIX = 'mock-session:'
const MAX_FAILED_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000

// `failsWith` fuerza un error; `isLocked` simula una cuenta siempre bloqueada; `invitation` impide ingresar hasta activar la cuenta.
const ACCOUNTS = [
  {
    user: {
      id: 'ana',
      name: 'Ana Torres',
      email: 'ana.torres@ocesa.com.mx',
      memberships: [createMockMembership('ocesa', 'admin')],
    },
  },
  {
    user: {
      id: 'varios',
      name: 'Vera Ríos',
      email: 'varios@seeker.test',
      memberships: [
        createMockMembership('ocesa', 'admin'),
        createMockMembership('liverpool', 'viewer'),
      ],
    },
  },
  {
    // Un afiliado por caso del panel: specs/003-affiliate-dashboard/quickstart.md.
    user: {
      id: 'panel',
      name: 'Ana Torres',
      email: 'panel@seeker.test',
      memberships: PANEL_AFFILIATE_IDS.map((id) => createMockMembership(id, 'admin')),
    },
  },
  {
    user: { id: 'ninguno', name: 'Nico Gil', email: 'ninguno@seeker.test', memberships: [] },
  },
  {
    user: {
      id: 'bloqueado',
      name: 'Beto Luna',
      email: 'bloqueado@seeker.test',
      memberships: [createMockMembership('ocesa', 'viewer')],
    },
    isLocked: true,
  },
  {
    user: {
      id: 'sinconexion',
      name: 'Sol Cano',
      email: 'sinconexion@seeker.test',
      memberships: [createMockMembership('ocesa', 'viewer')],
    },
    failsWith: { code: 'NETWORK_ERROR' },
  },
  {
    user: {
      id: 'cuenta',
      name: 'Carla Paz',
      email: 'cuenta@seeker.test',
      memberships: [createMockMembership('ocesa', 'finance')],
    },
  },
  {
    user: {
      id: 'nueva',
      name: 'Noelia Vega',
      email: 'nueva@ocesa.test',
      memberships: [createMockMembership('ocesa', 'admin')],
    },
    invitation: 'vigente',
  },
  {
    user: {
      id: 'lectura',
      name: 'Leo Sosa',
      email: 'lectura@ocesa.test',
      memberships: [createMockMembership('ocesa', 'viewer')],
    },
    invitation: 'lectura',
  },
  {
    user: {
      id: 'finanzas',
      name: 'Fabián Ríos',
      email: 'finanzas@ocesa.test',
      memberships: [createMockMembership('ocesa', 'finance')],
    },
    invitation: 'datos-cargados',
  },
  {
    user: {
      id: 'simultanea',
      name: 'Sara Díaz',
      email: 'simultanea@ocesa.test',
      memberships: [createMockMembership('ocesa', 'admin')],
    },
    invitation: 'datos-simultaneos',
  },
]

/** @param {string} userId */
export const createMockToken = (userId) => `${TOKEN_PREFIX}${userId}`

/** @param {number} remainingMs */
const createLockError = (remainingMs) =>
  new ApiError({
    code: 'LOGIN_LOCKED',
    status: 423,
    retryAfterSeconds: Math.ceil(remainingMs / 1000),
  })

/**
 * Cuenta un fallo, tenga cuenta o no ese email. El quinto seguido bloquea y reinicia el contador.
 * @param {string} email
 * @returns {ApiError}
 */
function registerFailedAttempt(email) {
  const { failedAttempts, lockedUntil } = readMockState()
  const attempts = (failedAttempts[email] ?? 0) + 1

  if (attempts < MAX_FAILED_ATTEMPTS) {
    updateMockState({ failedAttempts: { ...failedAttempts, [email]: attempts } })
    return new ApiError({ code: 'INVALID_CREDENTIALS', status: 401 })
  }

  updateMockState({
    failedAttempts: { ...failedAttempts, [email]: 0 },
    lockedUntil: { ...lockedUntil, [email]: Date.now() + LOCK_MS },
  })
  return createLockError(LOCK_MS)
}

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
 * Levanta el bloqueo y reinicia los intentos. No afecta a la cuenta siempre bloqueada.
 * @param {string} email
 */
export function clearLoginLock(email) {
  const key = email.toLowerCase()
  const { failedAttempts, lockedUntil } = readMockState()
  updateMockState({
    failedAttempts: { ...failedAttempts, [key]: 0 },
    lockedUntil: { ...lockedUntil, [key]: 0 },
  })
}

/** @param {{ email: string, password: string }} credentials */
export async function login({ email: rawEmail, password }) {
  await simulateLatency()

  const email = rawEmail.toLowerCase()
  const account = ACCOUNTS.find(({ user }) => user.email === email)
  if (account?.failsWith) throw new ApiError(account.failsWith)
  if (account?.isLocked) throw createLockError(LOCK_MS)

  const remainingLockMs = (readMockState().lockedUntil[email] ?? 0) - Date.now()
  if (remainingLockMs > 0) throw createLockError(remainingLockMs)

  const isPendingInvitation =
    account?.invitation && !readMockState().usedInvitations.includes(account.invitation)

  if (!account || isPendingInvitation || password !== DEMO_PASSWORD) {
    throw registerFailedAttempt(email)
  }

  updateMockState({ failedAttempts: { ...readMockState().failedAttempts, [email]: 0 } })
  return { token: createMockToken(account.user.id) }
}

export async function logout() {
  await simulateLatency()
}

/** @returns {Promise<import('../schemas/auth.schema').User>} */
export async function getMe() {
  await simulateLatency()

  const { token, endSession } = useSessionStore.getState()
  const account = ACCOUNTS.find(({ user }) => token === createMockToken(user.id))

  if (!account) {
    // Igual que el interceptor de apiClient ante un 401 con sesión iniciada.
    if (token) endSession()
    throw new ApiError({ code: 'UNAUTHENTICATED', status: 401 })
  }

  return userSchema.parse({
    ...account.user,
    memberships: account.user.memberships.filter(({ affiliateId }) => !hasLostAccess(affiliateId)),
  })
}
