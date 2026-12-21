import { apiClient, unwrap } from '@/lib/api-client'
import { payoutDataResponseSchema } from '@/utils/payout-data.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md. Lo usan el paso 2 de la activación y
// "Cargar datos ahora", siempre con la sesión de la persona invitada.

/** `codigo` del backend: alguno de los datos enviados ya estaba cargado (FR-046). */
export const PAYOUT_DATA_EXISTS_CODIGO = 19034

/**
 * Qué datos para cobrar tiene cargados el afiliado.
 * @param {number} affiliateId
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function getPayoutData(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payout-data.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.getPayoutData(affiliateId)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/datos-cobro`)),
  )
}

/**
 * Guarda los datos que faltaban, sin confirmación por email (FR-045). Incluye un archivo: va como multipart.
 * @param {{ affiliateId: number, form: import('@/utils/payout-data.schema').PayoutFieldsForm }} input
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function savePayoutData({ affiliateId, form }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payout-data.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.savePayoutData(affiliateId, form)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.postForm(`/portal-afiliados/${affiliateId}/datos-cobro/activacion`, form)),
  )
}
