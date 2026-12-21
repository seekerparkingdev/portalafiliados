// Cuenta de cobro simulada. La comparten los mocks de Pagos (spec 007) y de Cuenta y equipo (spec 008),
// para que las dos secciones muestren lo mismo en la misma pestaña (spec 008 research D6).

/** Espera de los pagos después de cambiar la cuenta (documento funcional, BANK_CHANGE). */
export const PAYOUT_HOLD_MS = 24 * 60 * 60 * 1000

/**
 * Lo que cambió mientras la pestaña está abierta. Nunca guarda la cuenta completa: solo sus últimos
 * 4 dígitos (spec 007 FR-025, spec 008 FR-012).
 * @type {Map<string, { status: 'active' | 'awaiting_confirmation' | 'on_hold', lastDigits: string, holdUntil: string | null }>}
 */
const savedAccounts = new Map()

/**
 * Datos fiscales cargados desde el portal (completar datos para cobrar), ya enmascarados.
 * @type {Map<string, { legalName: string, taxId: string, taxRegime: string, taxCertificateName: string }>}
 */
const savedFiscalData = new Map()

/**
 * Cuenta de cobro enmascarada del afiliado: la guardada o la de su caso simulado.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
export function buildMockPayoutAccount({ affiliateId, access, behavior }) {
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
 * Guarda los datos fiscales completados desde el portal, con el RFC o CUIT ya enmascarado.
 * @param {number} affiliateId
 * @param {{ legalName: string, taxId: string, taxRegime: string, taxCertificateName: string }} fiscalData
 */
export function saveMockFiscalData(affiliateId, fiscalData) {
  savedFiscalData.set(affiliateId, fiscalData)
}

/**
 * Datos fiscales completados desde el portal, si los hay.
 * @param {number} affiliateId
 */
export const getMockFiscalData = (affiliateId) => savedFiscalData.get(affiliateId)
