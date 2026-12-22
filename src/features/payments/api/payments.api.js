import { apiClient, unwrap } from '@/lib/api-client'
import { paymentsSummarySchema } from '@/utils/payments-summary.schema'
import { payoutDataResponseSchema } from '@/utils/payout-data.schema'

// Contrato del backend: specs/007-affiliate-payments/contracts/api.md ("Contrato real de la etapa 1").

/** `codigo` del backend: alguno de los datos enviados ya estaba cargado (A26). */
export const PAYOUT_DATA_EXISTS_CODIGO = 19034

/**
 * Montos de las comisiones, los mismos de Mi panel. Solo si el afiliado ve su comisión (FR-034).
 * @param {number} affiliateId
 * @returns {Promise<import('@/utils/payments-summary.schema').PaymentsSummary>}
 */
export async function getPaymentsSummary(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return paymentsSummarySchema.parse(unwrap(await mock.getPaymentsSummary(affiliateId)))
  }
  return paymentsSummarySchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/pagos`)))
}

/**
 * Datos para cobrar, con la cuenta enmascarada. Solo Admin y Finanzas (FR-003, FR-021).
 * @param {number} affiliateId
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function getPayoutData(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.getPayoutData(affiliateId)))
  }
  return payoutDataResponseSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/datos-cobro`)))
}

/**
 * Pide cambiar la CLABE o el CBU/CVU: sigue la anterior hasta confirmar desde el email (FR-022).
 * @param {number} affiliateId
 * @param {import('../schemas/payments.schema').BankAccountForm} form
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function requestBankChange(affiliateId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.requestBankChange(affiliateId, form)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.post(`/portal-afiliados/${affiliateId}/datos-cobro/cuenta`, form)),
  )
}

/**
 * Guarda los datos para cobrar que faltaban, sin confirmación por email. Puede llevar un archivo: va como
 * multipart (FR-024).
 * @param {number} affiliateId
 * @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form
 * @returns {Promise<import('@/utils/payout-data.schema').PayoutDataResponse>}
 */
export async function completePayoutData(affiliateId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return payoutDataResponseSchema.parse(unwrap(await mock.completePayoutData(affiliateId, form)))
  }
  return payoutDataResponseSchema.parse(
    unwrap(await apiClient.postForm(`/portal-afiliados/${affiliateId}/datos-cobro/activacion`, form)),
  )
}

/**
 * Confirma la cuenta nueva con el código del link del email. Es pública: no lleva la sesión (D18).
 * @param {string} token
 */
export async function confirmBankChange(token) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    await mock.confirmBankChange(token)
    return
  }
  await apiClient.post('/portal-afiliados/datos-cobro/cuenta/confirmar', { token }, { skipSession: true })
}
