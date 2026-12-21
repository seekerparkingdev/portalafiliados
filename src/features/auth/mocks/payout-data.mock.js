import { env } from '@/config/env'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import { ApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'
import { getMockSessionRole } from '@/mocks/accounts'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { simulateLatency } from '@/mocks/simulate-latency'
import { createMockToken } from './auth.mock'

// Respuestas de `portal-afiliados/{id_afiliado}/datos-cobro` con la forma del backend (contracts/api.md).
// No guardan nada: cada vez que se abre el paso 2 está igual.

/** Con esta cuenta, otra persona del afiliado cargó los datos mientras tanto (FR-046). */
const ALREADY_LOADED_USER_ID = 12
/** Con esta cuenta, Seeker ya cargó el régimen o la condición (A5). */
const PARTIAL_USER_ID = 13
/** Con esta cuenta, el socio no tiene razón social ni RFC (o CUIT). */
const WITHOUT_COMPANY_USER_ID = 14
/** Cuenta que el backend rechaza por el dígito de control, para ver el error en el campo. */
const INVALID_ACCOUNT = /^0+$/

/** Razón social y RFC (o CUIT) del afiliado simulado, que carga Seeker. */
const COMPANIES = {
  mx: { legal_name: 'Ocesa Entretenimiento S.A. de C.V.', tax_id: 'OCE123456AB3' },
  ar: { legal_name: 'Ocesa Argentina S.A.', tax_id: '30712345677' },
}

/** Catálogo `tax_conditions` del país, como lo manda el backend. */
const TAX_CONDITIONS = {
  mx: TAX_REGIMES.map(({ code, name }) => ({ id: code, name: `${code} · ${name}` })),
  ar: VAT_CONDITIONS.map(({ code, name }) => ({ id: code, name })),
}

/** Lo que Seeker ya cargó en el afiliado de la invitación parcial. */
const PARTIAL_TAX_CONDITION = { mx: '601', ar: 'registered' }

/** Razón social y RFC (o CUIT) del afiliado simulado; también los usa la invitación. */
export const getMockCompany = () => COMPANIES[env.country]

/** @param {number} userId */
const isSessionOf = (userId) => useSessionStore.getState().token === createMockToken(userId)

/**
 * Datos del afiliado como los responde el backend.
 * @param {{ tax_condition?: string | null, bank_account?: string | null, uploaded?: boolean }} loaded
 */
const buildPayoutData = ({ tax_condition = null, bank_account = null, uploaded = false }) => ({
  ...(isSessionOf(WITHOUT_COMPANY_USER_ID) ? { legal_name: null, tax_id: null } : getMockCompany()),
  tax_condition,
  tax_conditions: TAX_CONDITIONS[env.country],
  bank_account: bank_account && `•••• ${bank_account.slice(-4)}`,
  tax_certificate: uploaded ? { uploaded_at: '2026-12-21 10:00:00' } : null,
  pending_bank_change: null,
})

/** Lo que ya está cargado en el afiliado, según la cuenta de la sesión. */
const getLoaded = () =>
  isSessionOf(PARTIAL_USER_ID) ? { tax_condition: PARTIAL_TAX_CONDITION[env.country] } : {}

/** Igual que el backend: sin conexión, sin sesión o sin permiso, falla. @param {number} affiliateId */
async function simulateRequest(affiliateId) {
  await simulateLatency()
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
  const role = getMockSessionRole(affiliateId)
  if (!role) mockError(401, 'Token inválido')
  if (role === 'read') mockError(403, 'No tenés permiso para esta acción', 19030)
}

/** Igual que `GET portal-afiliados/{id_afiliado}/datos-cobro`. @param {number} affiliateId */
export async function getPayoutData(affiliateId) {
  await simulateRequest(affiliateId)
  return mockResponse(buildPayoutData(getLoaded()))
}

/**
 * Igual que `POST portal-afiliados/{id_afiliado}/datos-cobro/activacion`. No guarda nada.
 * @param {number} affiliateId
 * @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form Solo los datos que faltaban.
 */
export async function savePayoutData(affiliateId, form) {
  await simulateRequest(affiliateId)

  if (isSessionOf(ALREADY_LOADED_USER_ID)) {
    mockError(409, 'El afiliado ya tiene cargados esos datos', 19034)
  }
  if (form.bank_account && INVALID_ACCOUNT.test(form.bank_account)) {
    const message = env.country === 'ar' ? 'El CBU no es válido' : 'La CLABE no es válida'
    mockError(422, { bank_account: [message] })
  }

  const loaded = getLoaded()
  return mockResponse(
    buildPayoutData({
      tax_condition: form.tax_condition ?? loaded.tax_condition,
      bank_account: form.bank_account ?? loaded.bank_account,
      uploaded: Boolean(form.tax_certificate) || Boolean(loaded.uploaded),
    }),
  )
}
