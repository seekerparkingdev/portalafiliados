import { ApiError } from '@/lib/api-error'
import { getMockSessionRole, getMockSessionUser, setMockSessionRole } from '@/mocks/accounts'
import { findMockAffiliate } from '@/mocks/affiliates'
import { parseExact } from '@/mocks/parse-exact'
import { buildMockPayoutAccount, getMockFiscalData } from '@/mocks/payout-accounts'
import { simulateLatency } from '@/mocks/simulate-latency'
import {
  companySchema,
  MEMBER_STATUSES,
  notificationPreferencesSchema,
  teamMemberSchema,
  teamSchema,
} from '../schemas/account.schema'

// Casos en specs/008-account-team/quickstart.md. Contrato propuesto en contracts/api.md.

/** Avisos como el diseño: resumen y pagos prendidos, links por vencer apagado (nodo 6047:10319). */
const DEFAULT_PREFERENCES = { weeklySummary: true, paymentAlerts: true, expiringLinks: false }

/** Nombres para "Equipo grande": largos a propósito, para probar que pasan de línea (FR-026). */
const FIRST_NAMES = ['María Fernanda', 'José Luis', 'Ana Sofía', 'Juan Carlos', 'Guadalupe', 'Francisco Javier', 'Valentina', 'Miguel Ángel']
const LAST_NAMES = ['Hernández Castañeda', 'Pérez', 'Rodríguez de la Fuente', 'Ruiz', 'Martínez Villaseñor', 'López']
const LARGE_TEAM_SIZE = 40

/**
 * Equipo y avisos que cambian mientras la pestaña está abierta, por afiliado y persona.
 * @type {Map<string, import('../schemas/account.schema').TeamMember[]>}
 */
const teams = new Map()
/** @type {Map<string, import('../schemas/account.schema').NotificationPreferences>} */
const preferences = new Map()
/** Afiliados con una acción del equipo ya hecha ("Permiso quitado"). */
const actedAffiliates = new Set()

/**
 * El afiliado, la persona de la sesión y su rol; si no pertenece, `AFFILIATE_FORBIDDEN`.
 * @param {string} affiliateId
 */
function getAccountAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  const role = getMockSessionRole(affiliateId)
  const user = getMockSessionUser()
  if (!affiliate || !role || !user) throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  return { affiliate, role, user }
}

function assertOnline() {
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
}

/**
 * Dominio de los emails del equipo: "ocesa.com.mx" como el diseño.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
const getDomain = ({ affiliateId, access }) =>
  `${affiliateId.replace(/[^a-z0-9]/g, '')}.com.${access.country === 'ar' ? 'ar' : 'mx'}`

/**
 * @param {string} id
 * @param {string} name
 * @param {string} email
 * @param {import('../schemas/account.schema').Role} role
 * @param {import('../schemas/account.schema').MemberStatus} status
 */
const member = (id, name, email, role, status) => ({ id, name, email, role, status, isCurrentUser: false })

/**
 * Equipo inicial según el caso (D14): el del diseño, uno de cada estado o uno grande.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ id: string, name: string, email: string }} user
 */
function seedTeam(affiliate, user) {
  const domain = getDomain(affiliate)
  const { team = 'design', teamLastAdminConflict } = affiliate.behavior
  const items = [
    { ...member(`me-${user.id}`, user.name, user.email, 'admin', 'active'), isCurrentUser: true },
    member('juan', 'Juan Pérez', `finanzas@${domain}`, 'finance', 'active'),
    member('lucia', 'Lucía Ruiz', `mkt@${domain}`, 'viewer', 'invitation_pending'),
  ]
  if (teamLastAdminConflict) items.push(member('diego', 'Diego Salas', `direccion@${domain}`, 'admin', 'active'))
  if (team === 'all_states' || team === 'large') {
    items.push(
      member('marta', 'Marta Gómez', `marta.gomez@${domain}`, 'viewer', 'invitation_expired'),
      member('pablo', 'Pablo Ortiz', `pablo.ortiz@${domain}`, 'finance', 'deactivated'),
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
        member(
          `persona-${index}`,
          `${first} ${last}`,
          `${email}@${domain}`,
          ['admin', 'finance', 'viewer'][index % 3],
          MEMBER_STATUSES[index % MEMBER_STATUSES.length],
        ),
      )
    }
  }
  // Nunca dos veces el mismo email: si la persona de la sesión coincide con uno de ejemplo, ese se saca.
  return items.filter(
    (item, index) => item.isCurrentUser || items.findIndex(({ email }) => email === item.email) === index,
  )
}

/**
 * Quien usa el portal primero; después activos, pendientes, vencidos y desactivados; cada grupo por
 * nombre (FR-014, research D8).
 * @param {import('../schemas/account.schema').TeamMember[]} items
 */
const sortTeam = (items) =>
  [...items].sort(
    (a, b) =>
      Number(b.isCurrentUser) - Number(a.isCurrentUser) ||
      MEMBER_STATUSES.indexOf(a.status) - MEMBER_STATUSES.indexOf(b.status) ||
      a.name.localeCompare(b.name, 'es'),
  )

/**
 * Equipo del afiliado visto por la persona de la sesión. Solo Admin (FR-002).
 * @param {string} affiliateId
 */
function getTeamState(affiliateId) {
  const { affiliate, role, user } = getAccountAffiliate(affiliateId)
  if (role !== 'admin') throw new ApiError({ code: 'FORBIDDEN_ROLE', status: 403 })
  const key = `${affiliateId}:${user.id}`
  if (!teams.has(key)) teams.set(key, seedTeam(affiliate, user))
  return { affiliate, items: teams.get(key), save: (items) => teams.set(key, items) }
}

/**
 * Acción del equipo: en "Permiso quitado", a partir de la segunda otro Admin ya le cambió el rol a Lectura
 * (FR-031). La primera se acepta y queda anotada.
 * @param {string} affiliateId
 */
function getTeamStateForAction(affiliateId) {
  const state = getTeamState(affiliateId)
  if (state.affiliate.behavior.teamRoleRevoked && actedAffiliates.has(affiliateId)) {
    setMockSessionRole(affiliateId, 'viewer')
    throw new ApiError({ code: 'FORBIDDEN_ROLE', status: 403 })
  }
  return state
}

/**
 * Una persona del equipo que no es la de la sesión y está activa (FR-018, FR-019).
 * @param {import('../schemas/account.schema').TeamMember[]} items
 * @param {string} memberId
 */
function findEditableMember(items, memberId) {
  const found = items.find(({ id }) => id === memberId)
  if (!found) throw new ApiError({ code: 'NOT_FOUND', status: 404 })
  if (found.isCurrentUser || found.status !== 'active') {
    throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })
  }
  return found
}

/**
 * Si el cambio dejaría al afiliado sin Admin activo (FR-020).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {import('../schemas/account.schema').TeamMember[]} items
 * @param {import('../schemas/account.schema').TeamMember} target
 */
function assertKeepsAnAdmin(affiliate, items, target) {
  if (target.role !== 'admin') return
  const activeAdmins = items.filter(({ role, status }) => role === 'admin' && status === 'active').length
  if (affiliate.behavior.teamLastAdminConflict || activeAdmins <= 1) {
    throw new ApiError({ code: 'ROLE_LAST_ADMIN', status: 409 })
  }
}

/**
 * Cambia una persona del equipo y devuelve cómo quedó.
 * @param {string} affiliateId
 * @param {string} memberId
 * @param {(found: import('../schemas/account.schema').TeamMember, items: import('../schemas/account.schema').TeamMember[], affiliate: import('@/mocks/affiliates').MockAffiliate) => Partial<import('../schemas/account.schema').TeamMember>} change
 */
function updateMember(affiliateId, memberId, change) {
  const { affiliate, items, save } = getTeamState(affiliateId)
  const found = items.find(({ id }) => id === memberId)
  const updated = { ...found, ...change(found, items, affiliate) }
  actedAffiliates.add(affiliateId)
  save(items.map((item) => (item.id === memberId ? updated : item)))
  return parseExact(teamMemberSchema, updated)
}

/** @param {string} affiliateId */
export async function getCompany(affiliateId) {
  await simulateLatency()
  const { affiliate } = getAccountAffiliate(affiliateId)
  if (!affiliate.access.sections.payments) throw new ApiError({ code: 'SECTION_DISABLED', status: 403 })
  assertOnline()
  if (affiliate.behavior.companyFails) throw new ApiError({ code: 'NETWORK_ERROR' })

  const account = buildMockPayoutAccount(affiliate)
  if (account.status === 'pending') {
    return parseExact(companySchema, {
      legalName: null,
      taxId: null,
      taxRegime: null,
      taxCertificateName: null,
      account,
    })
  }
  const isArgentina = affiliate.access.country === 'ar'
  // Los datos fiscales de los afiliados simulados son placeholders, como el diseño.
  const fiscalData = getMockFiscalData(affiliateId) ?? {
    legalName: `[RAZÓN SOCIAL ${affiliate.affiliateName.toUpperCase()}]`,
    taxId: isArgentina ? '[CUIT]' : '[RFC]',
    taxRegime: isArgentina ? 'registered' : '601',
    taxCertificateName: isArgentina ? 'constancia_arca_2026.pdf' : 'constancia_2026.pdf',
  }
  return parseExact(companySchema, { ...fiscalData, account })
}

/** @param {string} affiliateId */
export async function getTeam(affiliateId) {
  await simulateLatency()
  const { affiliate, items } = getTeamState(affiliateId)
  assertOnline()
  if (affiliate.behavior.teamFails) throw new ApiError({ code: 'NETWORK_ERROR' })
  return parseExact(teamSchema, { items: sortTeam(items) })
}

/**
 * Invita a una persona: queda con la invitación pendiente (FR-015). Email repetido: USER_EXISTS (FR-016).
 * @param {string} affiliateId
 * @param {import('../schemas/account.schema').InviteForm} form
 */
export async function inviteMember(affiliateId, { name, email, role }) {
  await simulateLatency()
  const { items, save } = getTeamStateForAction(affiliateId)
  assertOnline()
  const normalizedEmail = email.trim().toLowerCase()
  if (items.some((item) => item.email.toLowerCase() === normalizedEmail)) {
    throw new ApiError({ code: 'USER_EXISTS', status: 409 })
  }
  const invited = member(`invitacion-${Date.now()}`, name.trim(), normalizedEmail, role, 'invitation_pending')
  save([...items, invited])
  actedAffiliates.add(affiliateId)
  return parseExact(teamMemberSchema, invited)
}

/**
 * Reenvía una invitación pendiente o vencida: vuelve a quedar pendiente (FR-017).
 * @param {string} affiliateId
 * @param {string} memberId
 */
export async function resendInvitation(affiliateId, memberId) {
  await simulateLatency()
  const { items } = getTeamStateForAction(affiliateId)
  assertOnline()
  const found = items.find(({ id }) => id === memberId)
  if (!found) throw new ApiError({ code: 'NOT_FOUND', status: 404 })
  if (!['invitation_pending', 'invitation_expired'].includes(found.status)) {
    throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })
  }
  return updateMember(affiliateId, memberId, () => ({ status: 'invitation_pending' }))
}

/**
 * Cambia el rol de una persona activa (FR-018, FR-020).
 * @param {string} affiliateId
 * @param {string} memberId
 * @param {import('../schemas/account.schema').Role} role
 */
export async function changeMemberRole(affiliateId, memberId, role) {
  await simulateLatency()
  const { affiliate, items } = getTeamStateForAction(affiliateId)
  assertOnline()
  const found = findEditableMember(items, memberId)
  if (role !== 'admin') assertKeepsAnAdmin(affiliate, items, found)
  return updateMember(affiliateId, memberId, () => ({ role }))
}

/**
 * Quita el acceso: queda desactivada, sin borrar lo que hizo (FR-019, FR-020).
 * @param {string} affiliateId
 * @param {string} memberId
 */
export async function removeMember(affiliateId, memberId) {
  await simulateLatency()
  const { affiliate, items } = getTeamStateForAction(affiliateId)
  assertOnline()
  assertKeepsAnAdmin(affiliate, items, findEditableMember(items, memberId))
  return updateMember(affiliateId, memberId, () => ({ status: 'deactivated' }))
}

/**
 * Avisos de la persona de la sesión en el afiliado (FR-028).
 * @param {string} affiliateId
 */
function getPreferencesKey(affiliateId) {
  const { user } = getAccountAffiliate(affiliateId)
  return `${affiliateId}:${user.id}`
}

/** @param {string} affiliateId */
export async function getNotificationPreferences(affiliateId) {
  await simulateLatency()
  const key = getPreferencesKey(affiliateId)
  assertOnline()
  return parseExact(notificationPreferencesSchema, preferences.get(key) ?? DEFAULT_PREFERENCES)
}

/**
 * Cambia un aviso, solo para esta persona y este afiliado (FR-029).
 * @param {string} affiliateId
 * @param {Partial<import('../schemas/account.schema').NotificationPreferences>} change
 */
export async function updateNotificationPreference(affiliateId, change) {
  await simulateLatency()
  const key = getPreferencesKey(affiliateId)
  const { affiliate } = getAccountAffiliate(affiliateId)
  assertOnline()
  if (affiliate.behavior.notificationsFail) throw new ApiError({ code: 'NETWORK_ERROR' })
  const updated = { ...(preferences.get(key) ?? DEFAULT_PREFERENCES), ...change }
  preferences.set(key, parseExact(notificationPreferencesSchema, updated))
  return preferences.get(key)
}
