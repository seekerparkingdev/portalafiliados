import { env } from '@/config/env'
import { simulateLatency } from './mock-state'
import {
  argentinaPayoutDataSummarySchema,
  payoutDataSummarySchema,
} from '../schemas/payout-data.schema'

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

  return env.country === 'ar' ? summarizeArgentina(form) : summarizeMexico(form)
}
