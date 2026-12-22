import { ApiError } from '@/lib/api-error'
import {
  getMockSessionRole,
  getMockSessionUser,
  hasMockTeamAction,
  markMockTeamAction,
  setMockSessionRole,
} from '@/mocks/accounts'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { buildMockPayoutData, requestMockBankChange, saveMockFiscalData } from '@/mocks/payout-accounts'
import { simulateLatency } from '@/mocks/simulate-latency'
import {
  MEMBER_STATUSES,
  notificationPreferencesSchema,
  ROLES,
  teamRowSchema,
  teamSchema,
} from '../schemas/account.schema'

// Respuestas con la forma del backend. Casos en "Conexión con el backend" de specs/008-account-team/quickstart.md.

/** Avisos como el diseño: resumen y pagos prendidos, links por vencer apagado (nodo 6047:10319). */
const DEFAULT_PREFERENCES = { weekly_summary: true, payment_alerts: true, expiring_links: false }

/** Nombres para "Equipo grande": largos a propósito, para probar que pasan de línea (FR-026). */
const FIRST_NAMES = ['María Fernanda', 'José Luis', 'Ana Sofía', 'Juan Carlos', 'Guadalupe', 'Francisco Javier', 'Valentina', 'Miguel Ángel']
const LAST_NAMES = ['Hernández Castañeda', 'Pérez', 'Rodríguez de la Fuente', 'Ruiz', 'Martínez Villaseñor', 'López']
const LARGE_TEAM_SIZE = 40

/**
 * Equipo y avisos que cambian mientras la pestaña está abierta, por afiliado y persona.
 * @type {Map<string, import('../schemas/account.schema').TeamRow[]>}
 */
const teams = new Map()
/** @type {Map<string, import('../schemas/account.schema').NotificationPreferences>} */
const preferences = new Map()

/**
 * El afiliado, la persona de la sesión y su rol, como `portal.afiliado` del backend.
 * @param {number} affiliateId
 */
async function getAccountAffiliate(affiliateId) {
  await simulateLatency()
  const affiliate = findMockAffiliate(affiliateId)
  const role = getMockSessionRole(affiliateId)
  const user = getMockSessionUser()
  if (!affiliate || !role || !user) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
  return { affiliate, role, user }
}

const rejectRole = () => mockError(403, 'Tu rol no permite esta acción.', 19030)

/**
 * Dominio de los emails del equipo: "ocesa.com.mx" como el diseño.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
const getDomain = ({ key, access }) =>
  `${key.replace(/[^a-z0-9]/g, '')}.com.${access.country === 'ar' ? 'ar' : 'mx'}`

let nextId = 1000

/**
 * @param {string} firstName
 * @param {string} lastName
 * @param {string} email
 * @param {import('../schemas/account.schema').Role} role
 * @param {import('../schemas/account.schema').MemberStatus} status
 * @returns {import('../schemas/account.schema').TeamRow}
 */
function member(firstName, lastName, email, role, status) {
  nextId += 1
  return { id: nextId, user: { id: nextId, first_name: firstName, last_name: lastName, email }, role, status }
}

/**
 * Equipo inicial según el caso (D14): el del diseño, uno de cada estado o uno grande.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {NonNullable<ReturnType<typeof getMockSessionUser>>} user
 */
function seedTeam(affiliate, user) {
  const domain = getDomain(affiliate)
  const { team = 'design', teamLastAdminConflict } = affiliate.behavior
  const items = [
    { ...member('', '', user.email, 'admin', 'active'), user },
    member('Juan', 'Pérez', `finanzas@${domain}`, 'finance', 'active'),
    member('Lucía Ruiz', '', `mkt@${domain}`, 'read', 'pending'),
  ]
  if (teamLastAdminConflict) items.push(member('Diego', 'Salas', `direccion@${domain}`, 'admin', 'active'))
  if (team === 'all_states' || team === 'large') {
    items.push(
      member('Marta', 'Gómez', `marta.gomez@${domain}`, 'read', 'expired'),
      member('Pablo', 'Ortiz', `pablo.ortiz@${domain}`, 'finance', 'disabled'),
    )
  }
  if (team === 'large') {
    for (let index = items.length; index < LARGE_TEAM_SIZE; index += 1) {
      const first = FIRST_NAMES[index % FIRST_NAMES.length]
      const last = LAST_NAMES[index % LAST_NAMES.length]
      const email = `${first}.${last}.${index}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9.]+/g, '')
      items.push(
        member(first, last, `${email}@${domain}`, ROLES[index % 3], MEMBER_STATUSES[index % MEMBER_STATUSES.length]),
      )
    }
  }
  // Nunca dos veces el mismo email: si la persona de la sesión coincide con uno de ejemplo, ese se saca.
  return items.filter((item, index) => items.findIndex((other) => other.user.email === item.user.email) === index)
}

/** Por rol, como lo ordena el backend. @param {import('../schemas/account.schema').TeamRow[]} rows */
const sortByRole = (rows) => [...rows].sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role))

/**
 * Equipo del afiliado visto por la persona de la sesión. Solo Admin (FR-002).
 * @param {number} affiliateId
 */
async function getTeamState(affiliateId) {
  const { affiliate, role, user } = await getAccountAffiliate(affiliateId)
  if (role !== 'admin') rejectRole()
  const key = `${affiliateId}:${user.id}`
  if (!teams.has(key)) teams.set(key, seedTeam(affiliate, user))
  return { affiliate, rows: teams.get(key), save: (rows) => teams.set(key, rows) }
}

/**
 * Acción del equipo: en "Permiso quitado", a partir de la segunda otro Admin ya le cambió el rol a Lectura
 * (FR-031). La primera se acepta y queda anotada.
 * @param {number} affiliateId
 */
async function getTeamStateForAction(affiliateId) {
  const state = await getTeamState(affiliateId)
  if (state.affiliate.behavior.teamRoleRevoked && hasMockTeamAction(affiliateId)) {
    setMockSessionRole(affiliateId, 'read')
    rejectRole()
  }
  return state
}

/**
 * Cambia una persona del equipo y devuelve cómo quedó.
 * @param {number} affiliateId
 * @param {number} memberId
 * @param {(found: import('../schemas/account.schema').TeamRow, state: Awaited<ReturnType<typeof getTeamState>>) => Partial<import('../schemas/account.schema').TeamRow>} change
 */
async function updateMember(affiliateId, memberId, change) {
  const state = await getTeamStateForAction(affiliateId)
  const found = state.rows.find(({ id }) => id === memberId)
  if (!found) mockError(404, 'No se encontró el usuario')
  const updated = { ...found, ...change(found, state) }
  markMockTeamAction(affiliateId)
  state.save(state.rows.map((row) => (row.id === memberId ? updated : row)))
  return mockResponse(parseExact(teamRowSchema, updated))
}

/**
 * Si el cambio dejaría al afiliado sin Admin activo (FR-020).
 * @param {import('../schemas/account.schema').TeamRow} target
 * @param {Awaited<ReturnType<typeof getTeamState>>} state
 */
function assertKeepsAnAdmin(target, { affiliate, rows }) {
  if (target.role !== 'admin') return
  const activeAdmins = rows.filter(({ role, status }) => role === 'admin' && status === 'active').length
  if (affiliate.behavior.teamLastAdminConflict || activeAdmins <= 1) {
    mockError(409, 'Tiene que quedar al menos un Admin.', 19010)
  }
}

/** Igual que `GET portal-afiliados/{id_afiliado}/datos-cobro`: los tres roles. @param {number} affiliateId */
export async function getCompany(affiliateId) {
  const { affiliate } = await getAccountAffiliate(affiliateId)
  if (affiliate.behavior.companyFails) throw new ApiError({ code: 'NETWORK_ERROR' })
  return mockResponse(buildMockPayoutData(affiliate))
}

/** Los datos para cobrar los cambian solo Admin y Finanzas (FR-002). @param {number} affiliateId */
async function getEditableAffiliate(affiliateId) {
  const { affiliate, role } = await getAccountAffiliate(affiliateId)
  if (role === 'read') rejectRole()
  return affiliate
}

/**
 * Igual que `PUT portal-afiliados/{id_afiliado}/datos-cobro`.
 * @param {number} affiliateId
 * @param {{ tax_condition: string }} form
 */
export async function updateTaxCondition(affiliateId, form) {
  const affiliate = await getEditableAffiliate(affiliateId)
  saveMockFiscalData(affiliate, form)
  return mockResponse(buildMockPayoutData(affiliate))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/constancia`.
 * @param {number} affiliateId
 * @param {{ tax_certificate: File }} form
 */
export async function replaceTaxCertificate(affiliateId, form) {
  const affiliate = await getEditableAffiliate(affiliateId)
  saveMockFiscalData(affiliate, form)
  return mockResponse(buildMockPayoutData(affiliate))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/cuenta`.
 * @param {number} affiliateId
 * @param {{ bank_account: string }} form
 */
export async function requestBankChange(affiliateId, form) {
  const affiliate = await getEditableAffiliate(affiliateId)
  requestMockBankChange(affiliate, form)
  return mockResponse(buildMockPayoutData(affiliate))
}

/** Igual que `GET portal-afiliados/{id_afiliado}/equipo`. @param {number} affiliateId */
export async function getTeam(affiliateId) {
  const { affiliate, rows } = await getTeamState(affiliateId)
  if (affiliate.behavior.teamFails) throw new ApiError({ code: 'NETWORK_ERROR' })
  return mockResponse(parseExact(teamSchema, sortByRole(rows)))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/equipo`. `concuenta@…` ya tiene cuenta de Seeker y `duplicado@…` es de
 * dos usuarios.
 * @param {number} affiliateId
 * @param {{ first_name: string, email: string, role: import('../schemas/account.schema').Role }} form
 */
export async function inviteMember(affiliateId, { first_name: firstName, email, role }) {
  const { rows, save } = await getTeamStateForAction(affiliateId)
  if (email.startsWith('duplicado@')) mockError(422, { email: ['Hay más de un usuario con ese email.'] })
  if (rows.some(({ user }) => user.email.toLowerCase() === email)) {
    mockError(409, 'Ese usuario ya tiene acceso a este afiliado.', 19009)
  }
  const invited = email.startsWith('concuenta@')
    ? member('Con', 'Cuenta', email, role, 'active')
    : member(firstName, '', email, role, 'pending')
  save([...rows, invited])
  markMockTeamAction(affiliateId)
  return mockResponse(parseExact(teamRowSchema, invited))
}

/**
 * Igual que `PATCH portal-afiliados/{id_afiliado}/equipo/{id_usuario}/reenviar`.
 * @param {number} affiliateId
 * @param {number} memberId
 */
export const resendInvitation = (affiliateId, memberId) =>
  updateMember(affiliateId, memberId, ({ status }) => {
    if (!['pending', 'expired'].includes(status)) {
      mockError(409, 'El usuario no tiene una invitación pendiente.', 19011)
    }
    return { status: 'pending' }
  })

/**
 * Igual que `PATCH portal-afiliados/{id_afiliado}/equipo/{id_usuario}/rol`.
 * @param {number} affiliateId
 * @param {number} memberId
 * @param {{ role: import('../schemas/account.schema').Role }} form
 */
export const changeMemberRole = (affiliateId, memberId, { role }) =>
  updateMember(affiliateId, memberId, (found, state) => {
    if (role !== 'admin') assertKeepsAnAdmin(found, state)
    return { role }
  })

/**
 * Igual que `PATCH portal-afiliados/{id_afiliado}/equipo/{id_usuario}/toggleSuspend`: alterna (D17).
 * @param {number} affiliateId
 * @param {number} memberId
 */
export const toggleMemberAccess = (affiliateId, memberId) =>
  updateMember(affiliateId, memberId, (found, state) => {
    if (found.status === 'disabled') return { status: 'active' }
    if (found.status === 'active') assertKeepsAnAdmin(found, state)
    return { status: 'disabled' }
  })

/** Igual que `GET portal-afiliados/{id_afiliado}/avisos`. @param {number} affiliateId */
export async function getNotificationPreferences(affiliateId) {
  const { user } = await getAccountAffiliate(affiliateId)
  return mockResponse(
    parseExact(notificationPreferencesSchema, preferences.get(`${affiliateId}:${user.id}`) ?? DEFAULT_PREFERENCES),
  )
}

/**
 * Igual que `PATCH portal-afiliados/{id_afiliado}/avisos`: solo de esta persona en este afiliado (FR-029).
 * @param {number} affiliateId
 * @param {Partial<import('../schemas/account.schema').NotificationPreferences>} change
 */
export async function updateNotificationPreference(affiliateId, change) {
  const { affiliate, user } = await getAccountAffiliate(affiliateId)
  if (affiliate.behavior.notificationsFail) throw new ApiError({ code: 'NETWORK_ERROR' })
  const key = `${affiliateId}:${user.id}`
  const updated = parseExact(notificationPreferencesSchema, { ...(preferences.get(key) ?? DEFAULT_PREFERENCES), ...change })
  preferences.set(key, updated)
  return mockResponse(updated)
}
