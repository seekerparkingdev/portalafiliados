import { apiClient, unwrap } from '@/lib/api-client'
import { payoutDataResponseSchema } from '@/utils/payout-data.schema'
import { notificationPreferencesSchema, teamRowSchema, teamSchema } from '../schemas/account.schema'

// Contrato del backend: specs/008-account-team/contracts/api.md ("Contrato real").

/** `codigo` del backend: el email ya está en el equipo (FR-016). */
export const USER_EXISTS_CODIGO = 19009
/** `codigo` del backend: el afiliado se quedaría sin Admin (FR-020). */
export const LAST_ADMIN_CODIGO = 19010

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/portal-afiliados/${affiliateId}`

/**
 * @param {number} affiliateId
 * @param {number} memberId
 */
const memberUrl = (affiliateId, memberId) => `${affiliateUrl(affiliateId)}/equipo/${memberId}`

/**
 * Datos de la empresa y cobro, con la cuenta enmascarada. Los tres roles (D15).
 * @param {number} affiliateId
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function getCompany(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.getCompany(affiliateId)))
  }
  return payoutDataResponseSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/datos-cobro`)))
}

/**
 * Cambia el régimen fiscal o la condición frente al IVA (D16).
 * @param {number} affiliateId
 * @param {string} taxCondition
 */
export async function updateTaxCondition(affiliateId, taxCondition) {
  const body = { tax_condition: taxCondition }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.updateTaxCondition(affiliateId, body)))
  }
  return payoutDataResponseSchema.parse(unwrap(await apiClient.put(`${affiliateUrl(affiliateId)}/datos-cobro`, body)))
}

/**
 * Reemplaza la constancia fiscal (D16).
 * @param {number} affiliateId
 * @param {File} file
 */
export async function replaceTaxCertificate(affiliateId, file) {
  const body = { tax_certificate: file }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.replaceTaxCertificate(affiliateId, body)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.postForm(`${affiliateUrl(affiliateId)}/datos-cobro/constancia`, body)),
  )
}

/**
 * Pide cambiar la CLABE o el CBU / CVU: sigue la anterior hasta confirmar desde el email (FR-009).
 * @param {number} affiliateId
 * @param {string} bankAccount
 */
export async function requestBankChange(affiliateId, bankAccount) {
  const body = { bank_account: bankAccount }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.requestBankChange(affiliateId, body)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.post(`${affiliateUrl(affiliateId)}/datos-cobro/cuenta`, body)),
  )
}

/**
 * Equipo del afiliado, ordenado por rol. Solo Admin (FR-002).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/account.schema').TeamRow[]>}
 */
export async function getTeam(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return teamSchema.parse(unwrap(await mock.getTeam(affiliateId)))
  }
  return teamSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/equipo`)))
}

/**
 * Invita a una persona. El nombre va entero en `first_name` (D19). Si ya tenía cuenta de Seeker, queda activa.
 * @param {number} affiliateId
 * @param {import('../schemas/account.schema').InviteForm} form
 * @returns {Promise<import('../schemas/account.schema').TeamRow>}
 */
export async function inviteMember(affiliateId, { name, email, role }) {
  const body = { first_name: name, email, role }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return teamRowSchema.parse(unwrap(await mock.inviteMember(affiliateId, body)))
  }
  return teamRowSchema.parse(unwrap(await apiClient.post(`${affiliateUrl(affiliateId)}/equipo`, body)))
}

/**
 * Reenvía una invitación pendiente o vencida (FR-017).
 * @param {number} affiliateId
 * @param {number} memberId
 * @returns {Promise<import('../schemas/account.schema').TeamRow>}
 */
export async function resendInvitation(affiliateId, memberId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return teamRowSchema.parse(unwrap(await mock.resendInvitation(affiliateId, memberId)))
  }
  return teamRowSchema.parse(unwrap(await apiClient.patch(`${memberUrl(affiliateId, memberId)}/reenviar`)))
}

/**
 * Cambia el rol de una persona activa (FR-018).
 * @param {number} affiliateId
 * @param {number} memberId
 * @param {import('../schemas/account.schema').Role} role
 * @returns {Promise<import('../schemas/account.schema').TeamRow>}
 */
export async function changeMemberRole(affiliateId, memberId, role) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return teamRowSchema.parse(unwrap(await mock.changeMemberRole(affiliateId, memberId, { role })))
  }
  return teamRowSchema.parse(unwrap(await apiClient.patch(`${memberUrl(affiliateId, memberId)}/rol`, { role })))
}

/**
 * Desactiva a una persona activa. Ojo: alterna; a una desactivada la reactiva (D17). Usar con `useRemoveMember`.
 * @param {number} affiliateId
 * @param {number} memberId
 * @returns {Promise<import('../schemas/account.schema').TeamRow>}
 */
export async function toggleMemberAccess(affiliateId, memberId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return teamRowSchema.parse(unwrap(await mock.toggleMemberAccess(affiliateId, memberId)))
  }
  return teamRowSchema.parse(unwrap(await apiClient.patch(`${memberUrl(affiliateId, memberId)}/toggleSuspend`)))
}

/**
 * Avisos por email de la persona en el afiliado (D9, D18).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/account.schema').NotificationPreferences>}
 */
export async function getNotificationPreferences(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return notificationPreferencesSchema.parse(unwrap(await mock.getNotificationPreferences(affiliateId)))
  }
  return notificationPreferencesSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/avisos`)))
}

/**
 * Cambia un solo aviso (D9).
 * @param {number} affiliateId
 * @param {Partial<import('../schemas/account.schema').NotificationPreferences>} change
 * @returns {Promise<import('../schemas/account.schema').NotificationPreferences>}
 */
export async function updateNotificationPreference(affiliateId, change) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return notificationPreferencesSchema.parse(unwrap(await mock.updateNotificationPreference(affiliateId, change)))
  }
  return notificationPreferencesSchema.parse(
    unwrap(await apiClient.patch(`${affiliateUrl(affiliateId)}/avisos`, change)),
  )
}
