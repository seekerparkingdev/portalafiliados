import { ApiError } from '@/lib/api-error'
import { getMockSessionRole } from '@/mocks/accounts'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { buildMockPaymentsSummary } from '@/mocks/payments-summary'
import {
  buildMockPayoutAccount,
  getMockFiscalData,
  PAYOUT_HOLD_MS,
  saveMockFiscalData,
  saveMockPayoutAccount,
} from '@/mocks/payout-accounts'
import { simulateLatency } from '@/mocks/simulate-latency'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import { paymentsSummarySchema } from '@/utils/payments-summary.schema'
import { getMissingPayoutFields } from '@/utils/payout-data'
import { payoutDataResponseSchema } from '@/utils/payout-data.schema'
import { getToday } from '@/utils/period'

// Respuestas con la forma del backend (contracts/api.md). Casos en "Etapa 1" de
// specs/007-affiliate-payments/quickstart.md.

/** Cuenta que el backend rechaza por el dígito de control. */
const INVALID_ACCOUNT = /^0+$/
/** Links de confirmación simulados: el vigente sirve una vez; cualquier otro ya no sirve. */
const VALID_TOKEN = 'demo-vigente'
const THROTTLED_TOKEN = 'demo-intentos'

const COMPANIES = {
  mx: { legal_name: 'Comercializadora Demo S.A. de C.V.', tax_id: 'CDE010101AB3' },
  ar: { legal_name: 'Comercializadora Demo S.A.', tax_id: '30712345677' },
}
const TAX_CONDITIONS = {
  mx: TAX_REGIMES.map(({ code, name }) => ({ id: code, name: `${code} · ${name}` })),
  ar: VAT_CONDITIONS.map(({ code, name }) => ({ id: code, name })),
}
const DEFAULT_CONDITION = { mx: '601', ar: 'registered' }

// En memoria: vuelven a empezar al recargar.
const usedTokens = new Set()
/** Afiliados en los que otra persona ya cargó datos ("Datos cargados por otra persona"). */
const takenAffiliates = new Set()

/** "AAAA-MM-DD HH:mm:ss" en hora de Argentina, como el backend. @param {number} time */
const toBackendDateTime = (time) =>
  new Date(time - 3 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')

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

/** @param {import('@/mocks/affiliates').MockAffiliate} affiliate */
function buildPayoutData(affiliate) {
  const { country } = affiliate.access
  const { status, lastDigits, holdUntil } = buildMockPayoutAccount(affiliate)
  const saved = getMockFiscalData(affiliate.affiliateId)
  const isPending = status === 'pending'
  const isTaken = takenAffiliates.has(affiliate.affiliateId)
  const hasCertificate = saved ? Boolean(saved.taxCertificateName) : !isPending && !affiliate.behavior.payoutDataPartial
  const expiresAt = holdUntil && Date.parse(holdUntil)

  return parseExact(payoutDataResponseSchema, {
    ...COMPANIES[country],
    tax_condition: saved?.taxRegime ?? (isPending && !isTaken ? null : DEFAULT_CONDITION[country]),
    tax_conditions: TAX_CONDITIONS[country],
    bank_account: lastDigits ? `•••• ${lastDigits}` : isTaken ? '•••• 5520' : null,
    tax_certificate: hasCertificate ? { uploaded_at: '2026-12-21 10:00:00' } : null,
    pending_bank_change: expiresAt
      ? { requested_at: toBackendDateTime(expiresAt - PAYOUT_HOLD_MS), expires_at: toBackendDateTime(expiresAt) }
      : null,
  })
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
  return mockResponse(buildPayoutData(await getPayoutAffiliate(affiliateId)))
}

/** @param {string | undefined} account @param {'mx' | 'ar'} country */
function assertValidAccount(account, country) {
  if (!account || !INVALID_ACCOUNT.test(account)) return
  mockError(422, { bank_account: [country === 'ar' ? 'El CBU no es válido' : 'La CLABE no es válida'] })
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/cuenta`: la cuenta no cambia hasta confirmar.
 * @param {number} affiliateId
 * @param {import('../schemas/payments.schema').BankAccountForm} form
 */
export async function requestBankChange(affiliateId, form) {
  const affiliate = await getPayoutAffiliate(affiliateId)
  assertValidAccount(form.bank_account, affiliate.access.country)
  saveMockPayoutAccount(affiliateId, {
    status: 'awaiting_confirmation',
    lastDigits: buildMockPayoutAccount(affiliate).lastDigits,
    holdUntil: new Date(Date.now() + PAYOUT_HOLD_MS).toISOString(),
  })
  return mockResponse(buildPayoutData(affiliate))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/activacion`.
 * @param {number} affiliateId
 * @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form Solo los datos que faltaban.
 */
export async function completePayoutData(affiliateId, form) {
  const affiliate = await getPayoutAffiliate(affiliateId)
  if (affiliate.behavior.payoutDataTaken) takenAffiliates.add(affiliateId)

  const current = buildPayoutData(affiliate)
  const missing = getMissingPayoutFields(current)
  if (Object.keys(form).some((key) => !missing.includes(key))) {
    mockError(409, 'Tu afiliado ya tenía cargados los datos para cobrar.', 19034)
  }
  const { country } = affiliate.access
  assertValidAccount(form.bank_account, country)

  // Cuenta y equipo los muestra después (spec 008 D6). Nunca se guarda la cuenta completa.
  saveMockPayoutAccount(affiliateId, {
    status: 'active',
    lastDigits: (form.bank_account ?? current.bank_account).slice(-4),
    holdUntil: null,
  })
  saveMockFiscalData(affiliateId, {
    legalName: COMPANIES[country].legal_name,
    taxId: COMPANIES[country].tax_id,
    taxRegime: form.tax_condition ?? current.tax_condition,
    taxCertificateName: form.tax_certificate?.name ?? (current.tax_certificate ? 'constancia.pdf' : ''),
  })
  return mockResponse(buildPayoutData(affiliate))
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
