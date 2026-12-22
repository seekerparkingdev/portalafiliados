// Datos para cobrar simulados, con la forma del backend. Los comparten los mocks de Pagos (spec 007) y de Cuenta y
// equipo (spec 008), para que las dos secciones muestren lo mismo en la misma pestaña (spec 008 research D6).
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import { mockError } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { payoutDataResponseSchema } from '@/utils/payout-data.schema'

/** Cuenta que el backend rechaza por el dígito de control. */
const INVALID_ACCOUNT = /^0+$/

const COMPANIES = {
  mx: { legal_name: 'Comercializadora Demo S.A. de C.V.', tax_id: 'CDE010101AB3' },
  ar: { legal_name: 'Comercializadora Demo S.A.', tax_id: '30712345677' },
}
const TAX_CONDITIONS = {
  mx: TAX_REGIMES.map(({ code, name }) => ({ id: code, name: `${code} · ${name}` })),
  ar: VAT_CONDITIONS.map(({ code, name }) => ({ id: code, name })),
}
const DEFAULT_CONDITION = { mx: '601', ar: 'registered' }

/** Afiliados en los que otra persona ya cargó datos ("Datos cargados por otra persona"). */
const takenAffiliates = new Set()

/** @param {number} affiliateId */
export const markMockPayoutDataTaken = (affiliateId) => takenAffiliates.add(affiliateId)

/** "AAAA-MM-DD HH:mm:ss" en hora de Argentina, como el backend. @param {number} time */
const toBackendDateTime = (time) =>
  new Date(time - 3 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ')

/** Cuánto vale el link para confirmar la cuenta nueva. */
const PAYOUT_HOLD_MS = 24 * 60 * 60 * 1000

/**
 * Lo que cambió mientras la pestaña está abierta. Nunca guarda la cuenta completa: solo sus últimos
 * 4 dígitos (spec 007 FR-025, spec 008 FR-012).
 * @type {Map<string, { status: 'active' | 'awaiting_confirmation' | 'on_hold', lastDigits: string, holdUntil: string | null }>}
 */
const savedAccounts = new Map()

/**
 * Régimen (o condición) y constancia cargados o cambiados desde el portal.
 * @type {Map<number, { taxCondition: string | null, uploadedAt: string | null }>}
 */
const savedFiscalData = new Map()

/**
 * Cuenta de cobro enmascarada del afiliado: la guardada o la de su caso simulado.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
function buildMockPayoutAccount({ affiliateId, access, behavior }) {
  const kind = access.country === 'ar' ? 'cbu' : 'clabe'
  const saved = savedAccounts.get(affiliateId)
  if (saved) return { kind, ...saved }
  if (behavior.payoutDataPending) return { status: 'pending', kind, lastDigits: null, holdUntil: null }
  if (behavior.accountOnHold) {
    return {
      status: 'on_hold',
      kind,
      lastDigits: '7310',
      holdUntil: new Date(Date.now() + PAYOUT_HOLD_MS * 0.8).toISOString(),
    }
  }
  return { status: 'active', kind, lastDigits: '4821', holdUntil: null }
}

/**
 * Guarda la cuenta nueva del afiliado (solo los últimos 4 dígitos).
 * @param {number} affiliateId
 * @param {{ status: 'active' | 'awaiting_confirmation' | 'on_hold', lastDigits: string, holdUntil: string | null }} account
 */
export function saveMockPayoutAccount(affiliateId, account) {
  savedAccounts.set(affiliateId, account)
}

/**
 * Datos para cobrar del afiliado, como `GET portal-afiliados/{id_afiliado}/datos-cobro`.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
export function buildMockPayoutData(affiliate) {
  const { country } = affiliate.access
  const { status, lastDigits, holdUntil } = buildMockPayoutAccount(affiliate)
  const saved = savedFiscalData.get(affiliate.affiliateId)
  const isPending = status === 'pending'
  const isTaken = takenAffiliates.has(affiliate.affiliateId)
  const uploadedAt = saved
    ? saved.uploadedAt
    : !isPending && !affiliate.behavior.payoutDataPartial && '2026-12-21 10:00:00'
  const expiresAt = holdUntil && Date.parse(holdUntil)

  return parseExact(payoutDataResponseSchema, {
    ...COMPANIES[country],
    tax_condition: saved?.taxCondition ?? (isPending && !isTaken ? null : DEFAULT_CONDITION[country]),
    tax_conditions: TAX_CONDITIONS[country],
    bank_account: lastDigits ? `•••• ${lastDigits}` : isTaken ? '•••• 5520' : null,
    tax_certificate: uploadedAt ? { uploaded_at: uploadedAt } : null,
    pending_bank_change: expiresAt
      ? { requested_at: toBackendDateTime(expiresAt - PAYOUT_HOLD_MS), expires_at: toBackendDateTime(expiresAt) }
      : null,
  })
}

/**
 * Cuenta que el backend rechaza (422).
 * @param {string | undefined} account
 * @param {'mx' | 'ar'} country
 */
export function assertValidMockAccount(account, country) {
  if (!account || !INVALID_ACCOUNT.test(account)) return
  mockError(422, { bank_account: [country === 'ar' ? 'El CBU no es válido' : 'La CLABE no es válida'] })
}

/**
 * Guarda el régimen (o condición) y la constancia; lo que no llega queda como estaba.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ tax_condition?: string, tax_certificate?: File }} form
 */
export function saveMockFiscalData(affiliate, form) {
  const current = buildMockPayoutData(affiliate)
  savedFiscalData.set(affiliate.affiliateId, {
    taxCondition: form.tax_condition ?? current.tax_condition,
    uploadedAt: form.tax_certificate
      ? toBackendDateTime(Date.now())
      : (current.tax_certificate?.uploaded_at ?? null),
  })
}

/**
 * Pide otra cuenta: la vigente no cambia hasta confirmar. Nunca guarda la cuenta completa.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ bank_account: string }} form
 */
export function requestMockBankChange(affiliate, form) {
  assertValidMockAccount(form.bank_account, affiliate.access.country)
  saveMockPayoutAccount(affiliate.affiliateId, {
    status: 'awaiting_confirmation',
    lastDigits: buildMockPayoutAccount(affiliate).lastDigits,
    holdUntil: new Date(Date.now() + PAYOUT_HOLD_MS).toISOString(),
  })
}
