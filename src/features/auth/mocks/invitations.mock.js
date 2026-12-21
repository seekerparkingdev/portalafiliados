import { ApiError } from '@/lib/api-error'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { simulateLatency } from '@/mocks/simulate-latency'
import { createMockToken } from './auth.mock'
import { readMockState, updateMockState } from './mock-state'
import { getMockCompany } from './payout-data.mock'

// Respuestas de `afiliados-invitaciones/*` con la forma del backend (contracts/api.md). Cada enlace es
// `/activar?token=<clave>&email=<email>`; con otro email, el backend lo trata como inválido.

const INVALID = { status: 404, data: 'La invitación no es válida', codigo: 19021 }
const USED = { status: 409, data: 'La invitación ya fue utilizada', codigo: 19033 }
const EXPIRED = { status: 410, data: 'La invitación expiró', codigo: 19022 }
const TOO_SOON = {
  status: 429,
  data: 'Ya te mandamos una invitación hace menos de 10 minutos. Revisá tu email o probá de nuevo en un rato.',
  codigo: 19018,
}

const OCESA = { id: 1, name: 'Ocesa' }

/**
 * `scenario` es lo que se guarda al usar la invitación, para no guardar el enlace. `userId` es la cuenta
 * de `src/mocks/accounts.js` que queda activa.
 */
const INVITATIONS = {
  'demo-vigente': { scenario: 'vigente', userId: 9, email: 'nueva@ocesa.test', role: 'admin', asksBillingData: true },
  // Ya creó su contraseña con la invitación de otro afiliado (FR-020).
  'demo-con-contrasena': {
    scenario: 'con-contrasena',
    userId: 8,
    email: 'cuenta@seeker.test',
    role: 'finance',
    needsPassword: false,
  },
  'demo-lectura': { scenario: 'lectura', userId: 10, email: 'lectura@ocesa.test', role: 'read' },
  'demo-datos-cargados': {
    scenario: 'datos-cargados',
    userId: 11,
    email: 'finanzas@ocesa.test',
    role: 'finance',
  },
  // Seeker ya cargó el régimen o la condición: ver payout-data.mock.js.
  'demo-datos-parciales': {
    scenario: 'datos-parciales',
    userId: 13,
    email: 'parcial@ocesa.test',
    role: 'admin',
    asksBillingData: true,
  },
  // El socio no tiene razón social ni RFC (o CUIT): ver payout-data.mock.js.
  'demo-sin-datos-fiscales': {
    scenario: 'sin-datos-fiscales',
    userId: 14,
    email: 'sinfiscales@ocesa.test',
    role: 'admin',
    asksBillingData: true,
    withoutCompany: true,
  },
  // Al guardar los datos para cobrar, otra persona ya los cargó: ver payout-data.mock.js.
  'demo-datos-simultaneos': {
    scenario: 'datos-simultaneos',
    userId: 12,
    email: 'simultanea@ocesa.test',
    role: 'admin',
    asksBillingData: true,
  },
  'demo-vencido': { scenario: 'vencido', email: 'vencida@ocesa.test', failsWith: EXPIRED },
  'demo-usado': { email: 'usada@ocesa.test', failsWith: USED },
  // Se abre vigente y vence al pulsar "Continuar".
  'demo-vence-al-continuar': {
    scenario: 'vence-al-continuar',
    email: 'tarde@ocesa.test',
    role: 'admin',
    asksBillingData: true,
    expiresOnActivate: true,
  },
  'demo-sin-conexion': { email: 'sinconexion@ocesa.test', failsWith: 'network' },
}

/** Como el backend: otra invitación nueva antes de 10 minutos responde 429. */
const RENEWAL_WAIT_MS = 10 * 60 * 1000

/** @param {string} scenario */
const isUsed = (scenario) => Boolean(scenario) && readMockState().usedInvitations.includes(scenario)

/**
 * La invitación del enlace, o el error que daría el backend.
 * @param {{ token: string, email: string }} link
 */
function findInvitation({ token, email }) {
  const entry = Object.hasOwn(INVITATIONS, token) ? INVITATIONS[token] : null
  if (!entry || entry.email !== email?.toLowerCase()) mockError(INVALID.status, INVALID.data, INVALID.codigo)
  if (entry.failsWith === 'network') throw new ApiError({ code: 'NETWORK_ERROR' })
  if (entry.failsWith) mockError(entry.failsWith.status, entry.failsWith.data, entry.failsWith.codigo)
  if (isUsed(entry.scenario)) mockError(USED.status, USED.data, USED.codigo)
  return entry
}

/**
 * La invitación como la responde `validar`.
 * @param {(typeof INVITATIONS)[string]} entry
 * @param {'pending' | 'active'} status
 */
function toInvitation(entry, status) {
  const company = entry.withoutCompany ? { legal_name: null, tax_id: null } : getMockCompany()
  const needsPassword = entry.needsPassword ?? true
  return {
    email: entry.email,
    first_name: null,
    last_name: null,
    phone: null,
    affiliate: OCESA,
    role: entry.role,
    needs_password: needsPassword,
    status,
    expires_at: '2026-12-28 10:00:00',
    // Lectura nunca carga datos para cobrar (FR-019).
    asks_billing_data: Boolean(entry.asksBillingData) && entry.role !== 'read',
    legal_name: company.legal_name,
    tax_id: company.tax_id,
  }
}

/** Igual que `POST afiliados-invitaciones/validar`. @param {{ token: string, email: string }} link */
export async function validateInvitation(link) {
  await simulateLatency()
  return mockResponse(toInvitation(findInvitation(link), 'pending'))
}

/**
 * Igual que `POST afiliados-invitaciones/activar`. La contraseña no se guarda: para volver a ingresar se usa
 * la de demostración.
 * @param {{ token: string, email: string }} activation
 */
export async function activateInvitation(activation) {
  await simulateLatency()

  const entry = findInvitation(activation)
  if (entry.expiresOnActivate) mockError(EXPIRED.status, EXPIRED.data, EXPIRED.codigo)

  updateMockState({ usedInvitations: [...readMockState().usedInvitations, entry.scenario] })
  const invitation = toInvitation(entry, 'active')
  // Sin sesión si ya tenía contraseña: va al ingreso (FR-020).
  return mockResponse({ ...invitation, token: invitation.needs_password ? createMockToken(entry.userId) : null })
}

/**
 * Igual que `POST afiliados-invitaciones/renovar`. En la simulación no se envía nada ni se anula el enlace; el
 * pedido se recuerda al recargar, para probar la espera de 10 minutos (FR-021).
 * @param {{ token: string, email: string }} link
 */
export async function renewInvitation(link) {
  await simulateLatency()

  const entry = Object.hasOwn(INVITATIONS, link.token) ? INVITATIONS[link.token] : null
  if (!entry || entry.email !== link.email?.toLowerCase()) mockError(INVALID.status, INVALID.data, INVALID.codigo)
  if (entry.failsWith === 'network') throw new ApiError({ code: 'NETWORK_ERROR' })
  if (entry.failsWith === USED || isUsed(entry.scenario)) mockError(USED.status, USED.data, USED.codigo)
  const { renewedInvitations } = readMockState()
  if (Date.now() - (renewedInvitations[entry.scenario] ?? 0) < RENEWAL_WAIT_MS) {
    mockError(TOO_SOON.status, TOO_SOON.data, TOO_SOON.codigo)
  }

  updateMockState({ renewedInvitations: { ...renewedInvitations, [entry.scenario]: Date.now() } })
  return mockResponse('Te mandamos una invitación nueva por email.')
}
