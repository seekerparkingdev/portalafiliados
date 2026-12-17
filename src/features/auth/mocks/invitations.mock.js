import { ApiError } from '@/lib/api-error'
import { simulateLatency } from '@/mocks/simulate-latency'
import { createMockToken } from './auth.mock'
import { readMockState, updateMockState } from './mock-state'
import { invitationSchema } from '../schemas/invitation.schema'

const OCESA = { affiliateId: 'ocesa', affiliateName: 'Ocesa' }

// `scenario` es lo que se guarda al usar la invitación, para no guardar el enlace.
const INVITATIONS = {
  'demo-vigente': {
    scenario: 'vigente',
    userId: 'nueva',
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'nueva@ocesa.test',
      role: 'admin',
      hasSeekerAccount: false,
      requiresPayoutData: true,
    },
  },
  'demo-con-cuenta': {
    scenario: 'con-cuenta',
    userId: 'cuenta',
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'cuenta@seeker.test',
      role: 'finance',
      hasSeekerAccount: true,
      requiresPayoutData: false,
    },
  },
  'demo-lectura': {
    scenario: 'lectura',
    userId: 'lectura',
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'lectura@ocesa.test',
      role: 'viewer',
      hasSeekerAccount: false,
      requiresPayoutData: false,
    },
  },
  'demo-datos-cargados': {
    scenario: 'datos-cargados',
    userId: 'finanzas',
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'finanzas@ocesa.test',
      role: 'finance',
      hasSeekerAccount: false,
      requiresPayoutData: false,
    },
  },
  // Al guardar los datos para cobrar, otra persona ya los cargó: ver payout-data.mock.js.
  'demo-datos-simultaneos': {
    scenario: 'datos-simultaneos',
    userId: 'simultanea',
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'simultanea@ocesa.test',
      role: 'admin',
      hasSeekerAccount: false,
      requiresPayoutData: true,
    },
  },
  'demo-vencido': { scenario: 'vencido', invitation: { status: 'expired' } },
  'demo-usado': { scenario: 'usado', invitation: { status: 'used' } },
  // Se abre vigente y vence al pulsar "Continuar".
  'demo-vence-al-continuar': {
    scenario: 'vence-al-continuar',
    expiresOnActivate: true,
    invitation: {
      status: 'valid',
      ...OCESA,
      email: 'tarde@ocesa.test',
      role: 'admin',
      hasSeekerAccount: false,
      requiresPayoutData: true,
    },
  },
  'demo-sin-conexion': { failsWith: { code: 'NETWORK_ERROR' } },
}

/** @param {string} token */
function findInvitation(token) {
  const entry = Object.hasOwn(INVITATIONS, token) ? INVITATIONS[token] : null
  if (entry?.failsWith) throw new ApiError(entry.failsWith)
  return entry
}

/** @param {string} scenario */
const isUsed = (scenario) => readMockState().usedInvitations.includes(scenario)

/**
 * @param {string} token
 * @returns {Promise<import('../schemas/invitation.schema').Invitation>}
 */
export async function getInvitation(token) {
  await simulateLatency()

  const entry = findInvitation(token)
  if (!entry) return invitationSchema.parse({ status: 'invalid' })
  if (isUsed(entry.scenario)) return invitationSchema.parse({ status: 'used' })
  return invitationSchema.parse(entry.invitation)
}

/**
 * Activa la cuenta. La contraseña no se guarda: para volver a ingresar se usa la de demostración.
 * @param {string} token
 * @returns {Promise<{ token: string }>}
 */
export async function activateAccount(token) {
  await simulateLatency()

  const entry = findInvitation(token)
  if (!entry) throw new ApiError({ code: 'INVITATION_INVALID', status: 404 })
  if (isUsed(entry.scenario) || entry.invitation.status === 'used') {
    throw new ApiError({ code: 'INVITATION_USED', status: 409 })
  }
  if (entry.expiresOnActivate || entry.invitation.status === 'expired') {
    throw new ApiError({ code: 'INVITATION_EXPIRED', status: 410 })
  }

  updateMockState({ usedInvitations: [...readMockState().usedInvitations, entry.scenario] })
  return { token: createMockToken(entry.userId) }
}

/**
 * Pide una invitación nueva. En la simulación no se envía nada ni se anula el enlace actual.
 * @param {string} token
 */
export async function renewInvitation(token) {
  await simulateLatency()

  if (!findInvitation(token)) throw new ApiError({ code: 'INVITATION_INVALID', status: 404 })
}
