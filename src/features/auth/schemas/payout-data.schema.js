import { z } from 'zod'
import { TAX_REGIMES } from '@/config/tax-regimes'

const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024
const PDF_TYPE = 'application/pdf'

export const payoutDataFormSchema = z.object({
  legalName: z.string().trim().min(1, 'Ingresá la razón social'),
  taxId: z
    .string()
    .transform((value) => value.replace(/\s/g, '').toUpperCase())
    .pipe(z.string().regex(/^[A-ZÑ&\d]{12,13}$/, 'El RFC tiene 12 o 13 caracteres')),
  taxRegime: z.enum(
    TAX_REGIMES.map(({ code }) => code),
    { error: 'Elegí un régimen fiscal' },
  ),
  clabe: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(/^\d{18}$/, 'La CLABE tiene 18 dígitos')),
  taxCertificate: z
    .instanceof(File, { error: 'Subí tu constancia en PDF' })
    .refine((file) => file.type === PDF_TYPE, 'Subí tu constancia en PDF')
    .refine((file) => file.size <= MAX_CERTIFICATE_BYTES, 'El archivo supera los 10 MB'),
})

/** Lo único que se muestra después de guardar; RFC y CLABE llegan enmascarados. */
export const payoutDataSummarySchema = z.object({
  legalName: z.string(),
  taxIdMasked: z.string(),
  clabeMasked: z.string(),
  taxCertificateName: z.string(),
  status: z.literal('in_review'),
})

/**
 * @typedef {Object} PayoutDataForm
 * @property {string} legalName
 * @property {string} taxId
 * @property {string} taxRegime
 * @property {string} clabe
 * @property {File} taxCertificate
 */

/**
 * @typedef {Object} PayoutDataSummary
 * @property {string} legalName
 * @property {string} taxIdMasked
 * @property {string} clabeMasked
 * @property {string} taxCertificateName
 * @property {'in_review'} status
 */
