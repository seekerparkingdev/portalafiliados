import { ApiError } from '@/lib/api-error'
import { getMockSessionRole } from '@/mocks/accounts'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { buildMockPaymentsSummary } from '@/mocks/payments-summary'
import {
  assertValidMockAccount,
  buildMockPayoutData,
  markMockPayoutDataTaken,
  requestMockBankChange,
  saveMockFiscalData,
  saveMockPayoutAccount,
} from '@/mocks/payout-accounts'
import { simulateLatency } from '@/mocks/simulate-latency'
import { paymentsSummarySchema } from '@/utils/payments-summary.schema'
import { getMissingPayoutFields } from '@/utils/payout-data'
import { getToday } from '@/utils/period'

// Respuestas con la forma del backend (contracts/api.md). Casos en "Etapa 1" de
// specs/007-affiliate-payments/quickstart.md.

/** Links de confirmación simulados: el vigente sirve una vez; cualquier otro ya no sirve. */
const VALID_TOKEN = 'demo-vigente'
const THROTTLED_TOKEN = 'demo-intentos'

// En memoria: vuelven a empezar al recargar.
const usedTokens = new Set()

/**
 * Persona sin acceso, sección apagada y fallas simuladas, como el backend.
 * @param {number} affiliateId
 */
async function getPaymentsAffiliate(affiliateId) {
  await simulateLatency()
  const affiliate = findMockAffiliate(affiliateId)
  const role = getMockSessionRole(affiliateId)
  if (!affiliate || !role) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  if (!navigator.onLine || affiliate.behavior.paymentsFail) throw new ApiError({ code: 'NETWORK_ERROR' })
  return { affiliate, role }
}

/** Los datos para cobrar son solo de Admin y Finanzas (FR-003). @param {number} affiliateId */
async function getPayoutAffiliate(affiliateId) {
  const { affiliate, role } = await getPaymentsAffiliate(affiliateId)
  if (role === 'read') mockError(403, 'No tenés permiso para esta acción', 19030)
  return affiliate
}

/** Igual que `GET portal-afiliados/{id_afiliado}/pagos`. @param {number} affiliateId */
export async function getPaymentsSummary(affiliateId) {
  const { affiliate } = await getPaymentsAffiliate(affiliateId)
  const { sections, commissionMode, country } = affiliate.access
  if (!sections.payments || commissionMode === 'none') {
    mockError(403, 'Esta sección no está habilitada para tu cuenta.', 19029)
  }
  return mockResponse(
    parseExact(paymentsSummarySchema, buildMockPaymentsSummary(affiliate.behavior, getToday(country))),
  )
}

/** Igual que `GET portal-afiliados/{id_afiliado}/datos-cobro`. @param {number} affiliateId */
export async function getPayoutData(affiliateId) {
  return mockResponse(buildMockPayoutData(await getPayoutAffiliate(affiliateId)))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/cuenta`: la cuenta no cambia hasta confirmar.
 * @param {number} affiliateId
 * @param {import('../schemas/payments.schema').BankAccountForm} form
 */
export async function requestBankChange(affiliateId, form) {
  const affiliate = await getPayoutAffiliate(affiliateId)
  requestMockBankChange(affiliate, form)
  return mockResponse(buildMockPayoutData(affiliate))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/activacion`.
 * @param {number} affiliateId
 * @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form Solo los datos que faltaban.
 */
export async function completePayoutData(affiliateId, form) {
  const affiliate = await getPayoutAffiliate(affiliateId)
  if (affiliate.behavior.payoutDataTaken) markMockPayoutDataTaken(affiliateId)

  const current = buildMockPayoutData(affiliate)
  const missing = getMissingPayoutFields(current)
  if (Object.keys(form).some((key) => !missing.includes(key))) {
    mockError(409, 'Tu afiliado ya tenía cargados los datos para cobrar.', 19034)
  }
  assertValidMockAccount(form.bank_account, affiliate.access.country)

  // Cuenta y equipo los muestra después (spec 008 D6). Nunca se guarda la cuenta completa. Los fiscales van primero:
  // se completan con los que ya estaban.
  saveMockFiscalData(affiliate, form)
  saveMockPayoutAccount(affiliateId, {
    status: 'active',
    lastDigits: (form.bank_account ?? current.bank_account).slice(-4),
    holdUntil: null,
  })
  return mockResponse(buildMockPayoutData(affiliate))
}

/** Igual que `POST portal-afiliados/datos-cobro/cuenta/confirmar`. @param {string} token */
export async function confirmBankChange(token) {
  await simulateLatency()
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
  if (token === THROTTLED_TOKEN) mockError(429, 'Too Many Attempts.')
  if (token !== VALID_TOKEN || usedTokens.has(token)) mockError(410, 'Este link ya no sirve.', 19032)
  usedTokens.add(token)
  return mockResponse(null)
}
