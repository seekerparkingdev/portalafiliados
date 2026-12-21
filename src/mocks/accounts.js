// Cuentas simuladas. Las usan los mocks de `auth` (ingreso y activación) y los de Pagos, que
// necesitan el rol de la persona en cada afiliado (spec 007 research D2).
import { useSessionStore } from '@/lib/session-store'
import { createMockMembership, PANEL_AFFILIATE_IDS } from '@/mocks/affiliates'

const TOKEN_PREFIX = 'mock-session:'

// `failsWith` fuerza un error; `isLocked` simula una cuenta siempre bloqueada; `invitation` impide ingresar hasta activar la cuenta.
export const MOCK_ACCOUNTS = [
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

/**
 * Roles cambiados mientras la pestaña está abierta ("Permiso quitado", spec 008), por persona y afiliado.
 * @type {Map<string, 'admin' | 'finance' | 'viewer'>}
 */
const changedRoles = new Map()
/** Afiliados con una acción del equipo ya hecha en esta sesión ("Permiso quitado", spec 008). */
const teamActions = new Set()

/** Anota una acción del equipo en un afiliado. @param {string} affiliateId */
export const markMockTeamAction = (affiliateId) => teamActions.add(affiliateId)

/** Si ya hubo una acción del equipo en el afiliado en esta sesión. @param {string} affiliateId */
export const hasMockTeamAction = (affiliateId) => teamActions.has(affiliateId)

/** Borra los roles cambiados y las acciones anotadas, al ingresar y al cerrar sesión: el caso se repite. */
export function resetMockSessionChanges() {
  changedRoles.clear()
  teamActions.clear()
}

/**
 * Las membresías de una persona con los roles que cambiaron en esta pestaña.
 * @param {{ id: string, memberships: { affiliateId: string, affiliateName: string, role: string }[] }} user
 */
export const getMockMemberships = (user) =>
  user.memberships.map((membership) => ({
    ...membership,
    role: changedRoles.get(`${user.id}:${membership.affiliateId}`) ?? membership.role,
  }))

/**
 * Rol de la persona de la sesión en un afiliado, o `undefined` si no pertenece.
 * @param {string} affiliateId
 * @returns {'admin' | 'finance' | 'viewer' | undefined}
 */
export function getMockSessionRole(affiliateId) {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (!account) return undefined
  return getMockMemberships(account.user).find((membership) => membership.affiliateId === affiliateId)?.role
}

/**
 * Cambia el rol de la persona de la sesión en un afiliado, como si lo hubiera cambiado otro Admin.
 * @param {string} affiliateId
 * @param {'admin' | 'finance' | 'viewer'} role
 */
export function setMockSessionRole(affiliateId, role) {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (account) changedRoles.set(`${account.user.id}:${affiliateId}`, role)
}

/**
 * Persona de la sesión, sin sus afiliados, o `undefined` si no hay sesión simulada (spec 008 D14).
 * @returns {{ id: string, name: string, email: string } | undefined}
 */
export function getMockSessionUser() {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (!account) return undefined
  const { id, name, email } = account.user
  return { id, name, email }
}
