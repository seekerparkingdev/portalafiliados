import { simulateLatency } from './mock-state'
import { payoutDataSummarySchema } from '../schemas/payout-data.schema'

/** @param {string} taxId */
const maskTaxId = (taxId) => `${taxId.slice(0, 3)}${'•'.repeat(taxId.length - 4)}${taxId.slice(-1)}`

/** @param {string} clabe */
const maskClabe = (clabe) => `•••• •••• •••• ••${clabe.slice(-4)}`

/**
 * Devuelve el resumen enmascarado, como lo haría la API. No guarda nada.
 * @param {import('../schemas/payout-data.schema').PayoutDataForm} form
 * @returns {Promise<import('../schemas/payout-data.schema').PayoutDataSummary>}
 */
export async function savePayoutData({ legalName, taxId, clabe, taxCertificate }) {
  await simulateLatency()

  return payoutDataSummarySchema.parse({
    legalName,
    taxIdMasked: maskTaxId(taxId),
    clabeMasked: maskClabe(clabe),
    taxCertificateName: taxCertificate.name,
    status: 'in_review',
  })
}
