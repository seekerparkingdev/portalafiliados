import { env } from '@/config/env'
import { apiClient } from '@/lib/api-client'
import {
  argentinaPayoutDataSummarySchema,
  payoutDataSummarySchema,
} from '@/utils/payout-data.schema'
import {
  payoutAccountSchema,
  paymentsAttentionSchema,
  settlementSchema,
  settlementsPageSchema,
} from '../schemas/payments.schema'

// Contrato propuesto: specs/007-affiliate-payments/contracts/api.md. El servidor elige la liquidación
// de la tarjeta, ordena, pagina, suma y valida las facturas (research D4, D5).

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}`

/**
 * @param {number} affiliateId
 * @param {string} settlementId
 */
const settlementUrl = (affiliateId, settlementId) =>
  `${affiliateUrl(affiliateId)}/settlements/${encodeURIComponent(settlementId)}`

/**
 * Historial en páginas de 12, con la liquidación de la tarjeta (D3).
 * @param {number} affiliateId
 * @param {number} page
 * @returns {Promise<import('../schemas/payments.schema').SettlementsPage>}
 */
export async function getSettlements(affiliateId, page) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.getSettlements(affiliateId, page)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/settlements`, { params: { page } })
  return settlementsPageSchema.parse(data)
}

/**
 * Una liquidación elegida en el historial o con `?liquidacion=` (D1).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @returns {Promise<import('../schemas/payments.schema').Settlement>}
 */
export async function getSettlement(affiliateId, settlementId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.getSettlement(affiliateId, settlementId)
  }
  const { data } = await apiClient.get(settlementUrl(affiliateId, settlementId))
  return settlementSchema.parse(data)
}

/**
 * Sube o reemplaza la factura, como `multipart/form-data` (D5).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @param {import('../schemas/payments.schema').InvoiceForm} form
 * @returns {Promise<import('../schemas/payments.schema').Settlement>}
 */
export async function uploadInvoice(affiliateId, settlementId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.uploadInvoice(affiliateId, settlementId, form)
  }
  const { data } = await apiClient.postForm(`${settlementUrl(affiliateId, settlementId)}/invoice`, form)
  return settlementSchema.parse(data)
}

/**
 * Comprobante de pago, como archivo (D12).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @returns {Promise<Blob>}
 */
export async function getReceipt(affiliateId, settlementId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.getReceipt(affiliateId, settlementId)
  }
  const { data } = await apiClient.get(`${settlementUrl(affiliateId, settlementId)}/receipt`, {
    responseType: 'blob',
  })
  return data
}

/**
 * Cuenta de cobro enmascarada (FR-021).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/payments.schema').PayoutAccount>}
 */
export async function getPayoutAccount(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.getPayoutAccount(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/payout-account`)
  return payoutAccountSchema.parse(data)
}

/**
 * Cambia la CLABE o el CBU / CVU (D10).
 * @param {number} affiliateId
 * @param {{ clabe: string } | { cbu: string }} form
 * @returns {Promise<import('../schemas/payments.schema').PayoutAccount>}
 */
export async function updatePayoutAccount(affiliateId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.updatePayoutAccount(affiliateId, form)
  }
  const { data } = await apiClient.put(`${affiliateUrl(affiliateId)}/payout-account`, form)
  return payoutAccountSchema.parse(data)
}

/**
 * Completa los datos para cobrar: la operación de la activación (spec 001), con un archivo (D8).
 * @param {number} affiliateId
 * @param {import('../schemas/payments.schema').PayoutDataForm} form
 * @returns {Promise<import('@/utils/payout-data.schema').AnyPayoutDataSummary>}
 */
export async function savePayoutData(affiliateId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.savePayoutData(affiliateId, form)
  }
  const { data } = await apiClient.postForm(`${affiliateUrl(affiliateId)}/payout-data`, form)
  return (env.country === 'ar' ? argentinaPayoutDataSummarySchema : payoutDataSummarySchema).parse(data)
}

/**
 * Si "Pagos" lleva el punto de aviso (D9).
 * @param {number} affiliateId
 * @returns {Promise<import('zod').infer<typeof paymentsAttentionSchema>>}
 */
export async function getPaymentsAttention(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.getPaymentsAttention(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/payments/attention`)
  return paymentsAttentionSchema.parse(data)
}

/**
 * Marca como visto el pago nuevo (D9).
 * @param {number} affiliateId
 */
export async function markPaymentsSeen(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payments.mock')
    return mock.markPaymentsSeen(affiliateId)
  }
  await apiClient.post(`${affiliateUrl(affiliateId)}/payments/seen`)
}
