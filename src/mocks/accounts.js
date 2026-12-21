// Cuentas simuladas. Las usan los mocks de `auth` (ingreso y activación), los de Pagos y los de Cuenta, que
// necesitan el rol de la persona en cada afiliado (spec 007 research D2).
import { useSessionStore } from '@/lib/session-store'
import { createMockMembership, PANEL_AFFILIATE_KEYS } from '@/mocks/affiliates'

const TOKEN_PREFIX = 'mock-session:'

/**
 * @param {number} id
 * @param {string} firstName
 * @param {string} lastName
 * @param {string} email
 */
const person = (id, firstName, lastName, email) => ({ id, first_name: firstName, last_name: lastName, email })

// `user` y `memberships` tienen la forma de la lista de afiliados del backend. `failsWith` fuerza un error con la
// respuesta del backend (`status`, `data`, `codigo`); `invitation` impide ingresar hasta activar la cuenta.
export const MOCK_ACCOUNTS = [
  { user: person(1, 'Ana', 'Torres', 'ana.torres@ocesa.com.mx'), memberships: [createMockMembership('ocesa', 'admin')] },
  {
    user: person(2, 'Vera', 'Ríos', 'varios@seeker.test'),
    memberships: [createMockMembership('ocesa', 'admin'), createMockMembership('liverpool', 'read')],
  },
  {
    // Un afiliado por caso del panel: specs/003-affiliate-dashboard/quickstart.md.
    user: person(3, 'Ana', 'Torres', 'panel@seeker.test'),
    memberships: PANEL_AFFILIATE_KEYS.map((key) => createMockMembership(key, 'admin')),
  },
  { user: person(4, 'Nico', 'Gil', 'ninguno@seeker.test'), memberships: [] },
  {
    user: person(5, 'Sol', 'Cano', 'sinconexion@seeker.test'),
    memberships: [createMockMembership('ocesa', 'read')],
    failsWith: 'network',
  },
  {
    user: person(6, 'Susana', 'Mena', 'suspendida@seeker.test'),
    memberships: [createMockMembership('ocesa', 'read')],
    failsWith: { status: 403, data: 'Tu cuenta se encuentra suspendida', codigo: null },
  },
  {
    user: person(7, 'Óscar', 'Lara', 'afiliado-suspendido@seeker.test'),
    memberships: [createMockMembership('ocesa', 'read')],
    failsWith: { status: 403, data: 'Tu organización se encuentra suspendida', codigo: 15001 },
  },
  { user: person(8, 'Carla', 'Paz', 'cuenta@seeker.test'), memberships: [createMockMembership('ocesa', 'finance')] },
  {
    user: person(9, 'Noelia', 'Vega', 'nueva@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'admin')],
    invitation: 'vigente',
  },
  {
    user: person(10, 'Leo', 'Sosa', 'lectura@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'read')],
    invitation: 'lectura',
  },
  {
    user: person(11, 'Fabián', 'Ríos', 'finanzas@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'finance')],
    invitation: 'datos-cargados',
  },
  {
    user: person(12, 'Sara', 'Díaz', 'simultanea@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'admin')],
    invitation: 'datos-simultaneos',
  },
  {
    user: person(13, 'Pablo', 'Ruiz', 'parcial@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'admin')],
    invitation: 'datos-parciales',
  },
  {
    user: person(14, 'Lucía', 'Paz', 'sinfiscales@ocesa.test'),
    memberships: [createMockMembership('ocesa', 'admin')],
    invitation: 'sin-datos-fiscales',
  },
]

/** @param {number} userId */
export const createMockToken = (userId) => `${TOKEN_PREFIX}${userId}`

/**
 * Roles cambiados mientras la pestaña está abierta ("Permiso quitado", spec 008), por persona y afiliado.
 * @type {Map<string, 'admin' | 'finance' | 'read'>}
 */
const changedRoles = new Map()
/** Afiliados con una acción del equipo ya hecha en esta sesión ("Permiso quitado", spec 008). */
const teamActions = new Set()

/** Anota una acción del equipo en un afiliado. @param {number} affiliateId */
export const markMockTeamAction = (affiliateId) => teamActions.add(affiliateId)

/** Si ya hubo una acción del equipo en el afiliado en esta sesión. @param {number} affiliateId */
export const hasMockTeamAction = (affiliateId) => teamActions.has(affiliateId)

/** Borra los roles cambiados y las acciones anotadas, al ingresar y al cerrar sesión: el caso se repite. */
export function resetMockSessionChanges() {
  changedRoles.clear()
  teamActions.clear()
}

/**
 * Los afiliados de una cuenta con los roles que cambiaron en esta pestaña.
 * @param {(typeof MOCK_ACCOUNTS)[number]} account
 */
export const getMockMemberships = ({ user, memberships }) =>
  memberships.map((membership) => ({
    ...membership,
    role: changedRoles.get(`${user.id}:${membership.id}`) ?? membership.role,
  }))

/**
 * Rol de la persona de la sesión en un afiliado, o `undefined` si no pertenece.
 * @param {number} affiliateId
 * @returns {'admin' | 'finance' | 'read' | undefined}
 */
export function getMockSessionRole(affiliateId) {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (!account) return undefined
  return getMockMemberships(account).find((membership) => membership.id === affiliateId)?.role
}

/**
 * Cambia el rol de la persona de la sesión en un afiliado, como si lo hubiera cambiado otro Admin.
 * @param {number} affiliateId
 * @param {'admin' | 'finance' | 'read'} role
 */
export function setMockSessionRole(affiliateId, role) {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (account) changedRoles.set(`${account.user.id}:${affiliateId}`, role)
}

/**
 * Persona de la sesión, con nombre completo, o `undefined` si no hay sesión simulada (spec 008 D14).
 * @returns {{ id: number, name: string, email: string } | undefined}
 */
export function getMockSessionUser() {
  const { token } = useSessionStore.getState()
  const account = MOCK_ACCOUNTS.find(({ user }) => token === createMockToken(user.id))
  if (!account) return undefined
  const { id, first_name: firstName, last_name: lastName, email } = account.user
  return { id, name: `${firstName} ${lastName}`, email }
}
