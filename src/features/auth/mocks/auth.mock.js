import { ApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'
import { readMockState, simulateLatency } from './mock-state'
import { userSchema } from '../schemas/auth.schema'

const DEMO_PASSWORD = 'Seeker2026demo'
const TOKEN_PREFIX = 'mock-session:'

const OCESA = { affiliateId: 'ocesa', affiliateName: 'Ocesa' }
const LIVERPOOL = { affiliateId: 'liverpool', affiliateName: 'Liverpool' }

// `failsWith` fuerza un error; `invitation` impide ingresar hasta activar la cuenta.
const ACCOUNTS = [
  {
    user: {
      id: 'ana',
      name: 'Ana Torres',
      email: 'ana.torres@ocesa.com.mx',
      memberships: [{ ...OCESA, role: 'admin' }],
    },
  },
  {
    user: {
      id: 'varios',
      name: 'Vera Ríos',
      email: 'varios@seeker.test',
      memberships: [
        { ...OCESA, role: 'admin' },
        { ...LIVERPOOL, role: 'viewer' },
      ],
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
      memberships: [{ ...OCESA, role: 'viewer' }],
    },
  },
  {
    user: {
      id: 'sinconexion',
      name: 'Sol Cano',
      email: 'sinconexion@seeker.test',
      memberships: [{ ...OCESA, role: 'viewer' }],
    },
    failsWith: { code: 'NETWORK_ERROR' },
  },
  {
    user: {
      id: 'cuenta',
      name: 'Carla Paz',
      email: 'cuenta@seeker.test',
      memberships: [{ ...OCESA, role: 'finance' }],
    },
  },
  {
    user: {
      id: 'nueva',
      name: 'Noelia Vega',
      email: 'nueva@ocesa.test',
      memberships: [{ ...OCESA, role: 'admin' }],
    },
    invitation: 'vigente',
  },
  {
    user: {
      id: 'lectura',
      name: 'Leo Sosa',
      email: 'lectura@ocesa.test',
      memberships: [{ ...OCESA, role: 'viewer' }],
    },
    invitation: 'sin-paso-2',
  },
]

/** @param {string} userId */
export const createMockToken = (userId) => `${TOKEN_PREFIX}${userId}`

/** @param {{ email: string, password: string }} credentials */
export async function login({ email, password }) {
  await simulateLatency()

  const account = ACCOUNTS.find(({ user }) => user.email === email.toLowerCase())
  if (account?.failsWith) throw new ApiError(account.failsWith)

  const isPendingInvitation =
    account?.invitation && !readMockState().usedInvitations.includes(account.invitation)

  if (!account || isPendingInvitation || password !== DEMO_PASSWORD) {
    throw new ApiError({ code: 'INVALID_CREDENTIALS', status: 401 })
  }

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

  return userSchema.parse(account.user)
}
