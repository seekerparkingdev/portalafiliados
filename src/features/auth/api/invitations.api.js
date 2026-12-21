import { apiClient, unwrap } from '@/lib/api-client'
import { activationResponseSchema, invitationSchema } from '../schemas/invitation.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md. Token y email del enlace viajan en el
// cuerpo y no se guardan ni se registran (FR-025).

/** `codigo` del backend → por qué el enlace no sirve (FR-010). */
const STATUS_BY_CODIGO = {
  19021: 'invalid',
  19033: 'used',
  19022: 'expired',
}

/** `codigo` del backend: se pidió una invitación nueva hace menos de 10 minutos. */
export const RENEWAL_TOO_SOON_CODIGO = 19018

/**
 * Por qué el enlace no sirve, si el error es uno de esos casos; si no, `undefined`.
 * @param {unknown} error
 * @returns {'expired' | 'used' | 'invalid' | undefined}
 */
export const getInvitationErrorStatus = (error) => STATUS_BY_CODIGO[error?.codigo]

/**
 * @param {{ token: string, email: string }} link
 * @returns {Promise<import('../schemas/invitation.schema').InvitationLookup>}
 */
export async function getInvitation(link) {
  try {
    let response
    if (import.meta.env.VITE_USE_MOCKS === 'true') {
      const mock = await import('../mocks/invitations.mock')
      response = await mock.validateInvitation(link)
    } else {
      response = await apiClient.post('/afiliados-invitaciones/validar', link)
    }
    return { status: 'valid', invitation: invitationSchema.parse(unwrap(response)) }
  } catch (error) {
    const status = getInvitationErrorStatus(error)
    if (status) return { status }
    throw error
  }
}

/**
 * Activa la cuenta (paso 1). Sin contraseña ni términos si la persona ya tiene contraseña (FR-020).
 * @param {{
 *   token: string,
 *   email: string,
 *   password?: string,
 *   password_confirmation?: string,
 *   accepts_terms?: true,
 * }} activation
 * @returns {Promise<import('../schemas/invitation.schema').ActivationResponse>}
 */
export async function activateAccount(activation) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/invitations.mock')
    return activationResponseSchema.parse(unwrap(await mock.activateInvitation(activation)))
  }
  return activationResponseSchema.parse(
    unwrap(await apiClient.post('/afiliados-invitaciones/activar', activation)),
  )
}

/**
 * Pide una invitación nueva, que llega por email (FR-021).
 * @param {{ token: string, email: string }} link
 * @returns {Promise<void>}
 */
export async function renewInvitation(link) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/invitations.mock')
    await mock.renewInvitation(link)
    return
  }
  await apiClient.post('/afiliados-invitaciones/renovar', link)
}
