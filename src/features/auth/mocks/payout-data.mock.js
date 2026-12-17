import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { useSessionStore } from '@/lib/session-store'
import { simulateLatency } from '@/mocks/simulate-latency'
import { createMockToken } from './auth.mock'
import {
  argentinaPayoutDataSummarySchema,
  payoutDataSummarySchema,
} from '../schemas/payout-data.schema'

// Con esta cuenta, otra persona del afiliado cargó los datos mientras tanto.
const ALREADY_LOADED_USER_ID = 'simultanea'

/** @param {string} rfc */
const maskRfc = (rfc) => `${rfc.slice(0, 3)}${'•'.repeat(rfc.length - 4)}${rfc.slice(-1)}`

/** @param {string} clabe */
const maskClabe = (clabe) => `•••• •••• •••• ••${clabe.slice(-4)}`

/** @param {string} cuit */
const maskCuit = (cuit) => `${cuit.slice(0, 2)}-${'•'.repeat(8)}-${cuit.slice(-1)}`

/** @param {string} cbu */
const maskCbu = (cbu) => `•••• •••• •••• •••• ••${cbu.slice(-4)}`

/** @param {import('../schemas/payout-data.schema').PayoutDataForm} form */
const summarizeMexico = ({ legalName, taxId, clabe, taxCertificate }) =>
  payoutDataSummarySchema.parse({
    legalName,
    taxIdMasked: maskRfc(taxId),
    clabeMasked: maskClabe(clabe),
    taxCertificateName: taxCertificate.name,
    status: 'in_review',
  })

/** @param {import('../schemas/payout-data.schema').ArgentinaPayoutDataForm} form */
const summarizeArgentina = ({ legalName, taxId, vatCondition, cbu, taxCertificate }) =>
  argentinaPayoutDataSummarySchema.parse({
    legalName,
    taxIdMasked: maskCuit(taxId),
    vatCondition,
    cbuMasked: maskCbu(cbu),
    taxCertificateName: taxCertificate.name,
    status: 'in_review',
  })

/**
 * Devuelve el resumen enmascarado del país de la publicación, como lo haría la API. No guarda nada.
 * @param {import('../schemas/payout-data.schema').AnyPayoutDataForm} form
 */
export async function savePayoutData(form) {
  await simulateLatency()

  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })
  if (useSessionStore.getState().token === createMockToken(ALREADY_LOADED_USER_ID)) {
    throw new ApiError({ code: 'PAYOUT_DATA_EXISTS', status: 409 })
  }

  return env.country === 'ar' ? summarizeArgentina(form) : summarizeMexico(form)
}
