import { apiClient } from '@/lib/api-client'
import {
  companySchema,
  notificationPreferencesSchema,
  teamMemberSchema,
  teamSchema,
} from '../schemas/account.schema'

// Contrato propuesto: specs/008-account-team/contracts/api.md. El servidor filtra por el afiliado de la
// sesión, ordena el equipo y valida los permisos (research D2, D8).

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}`

/**
 * @param {number} affiliateId
 * @param {string} memberId
 */
const memberUrl = (affiliateId, memberId) => `${affiliateUrl(affiliateId)}/team/${encodeURIComponent(memberId)}`

/**
 * Datos de la empresa y cobro, con la cuenta enmascarada (D4).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/account.schema').Company>}
 */
export async function getCompany(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.getCompany(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/company`)
  return companySchema.parse(data)
}

/**
 * Equipo del afiliado, ya ordenado. Solo Admin (D2, D8).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/account.schema').Team>}
 */
export async function getTeam(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.getTeam(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/team`)
  return teamSchema.parse(data)
}

/**
 * Invita a una persona con nombre, email y rol (D7).
 * @param {number} affiliateId
 * @param {import('../schemas/account.schema').InviteForm} form
 * @returns {Promise<import('../schemas/account.schema').TeamMember>}
 */
export async function inviteMember(affiliateId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.inviteMember(affiliateId, form)
  }
  const { data } = await apiClient.post(`${affiliateUrl(affiliateId)}/team`, form)
  return teamMemberSchema.parse(data)
}

/**
 * Reenvía una invitación pendiente o vencida (D7).
 * @param {number} affiliateId
 * @param {string} memberId
 * @returns {Promise<import('../schemas/account.schema').TeamMember>}
 */
export async function resendInvitation(affiliateId, memberId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.resendInvitation(affiliateId, memberId)
  }
  const { data } = await apiClient.post(`${memberUrl(affiliateId, memberId)}/resend`)
  return teamMemberSchema.parse(data)
}

/**
 * Cambia el rol de una persona activa (D7).
 * @param {number} affiliateId
 * @param {string} memberId
 * @param {import('../schemas/account.schema').Role} role
 * @returns {Promise<import('../schemas/account.schema').TeamMember>}
 */
export async function changeMemberRole(affiliateId, memberId, role) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.changeMemberRole(affiliateId, memberId, role)
  }
  const { data } = await apiClient.patch(memberUrl(affiliateId, memberId), { role })
  return teamMemberSchema.parse(data)
}

/**
 * Quita el acceso de una persona activa: queda desactivada (D7).
 * @param {number} affiliateId
 * @param {string} memberId
 * @returns {Promise<import('../schemas/account.schema').TeamMember>}
 */
export async function removeMember(affiliateId, memberId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.removeMember(affiliateId, memberId)
  }
  const { data } = await apiClient.delete(memberUrl(affiliateId, memberId))
  return teamMemberSchema.parse(data)
}

/**
 * Avisos por email de la persona en el afiliado (D9).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/account.schema').NotificationPreferences>}
 */
export async function getNotificationPreferences(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/account.mock')
    return mock.getNotificationPreferences(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/notification-preferences`)
  return notificationPreferencesSchema.parse(data)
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
    return mock.updateNotificationPreference(affiliateId, change)
  }
  const { data } = await apiClient.patch(`${affiliateUrl(affiliateId)}/notification-preferences`, change)
  return notificationPreferencesSchema.parse(data)
}
