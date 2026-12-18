// Datos para cobrar: los usan la activación (spec 001) y Pagos (spec 007, research D7).
import { z } from 'zod'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'

const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024
const PDF_TYPE = 'application/pdf'

const legalName = z.string().trim().min(1, 'Ingresá la razón social')

const taxCertificate = z
  .instanceof(File, { error: 'Subí tu constancia en PDF' })
  .refine((file) => file.type === PDF_TYPE, 'Subí tu constancia en PDF')
  .refine((file) => file.size <= MAX_CERTIFICATE_BYTES, 'El archivo supera los 10 MB')

/**
 * Número que se puede pegar con espacios o guiones.
 * @param {number} length
 * @param {string} message
 */
const digits = (length, message) =>
  z
    .string()
    .transform((value) => value.replace(/[\s-]/g, ''))
    .pipe(z.string().regex(new RegExp(`^\\d{${length}}$`), message))

/** CLABE de México: se puede pegar con espacios o guiones. También la usa Pagos (spec 007). */
export const clabeSchema = digits(18, 'La CLABE tiene 18 dígitos')

/** CBU o CVU de Argentina. También lo usa Pagos (spec 007). */
export const cbuSchema = digits(22, 'El CBU o CVU tiene 22 dígitos')

/** México */
export const payoutDataFormSchema = z.object({
  legalName,
  taxId: z
    .string()
    .transform((value) => value.replace(/\s/g, '').toUpperCase())
    .pipe(z.string().regex(/^[A-ZÑ&\d]{12,13}$/, 'El RFC tiene 12 o 13 caracteres')),
  taxRegime: z.enum(
    TAX_REGIMES.map(({ code }) => code),
    { error: 'Elegí un régimen fiscal' },
  ),
  clabe: clabeSchema,
  taxCertificate,
})

const vatCondition = z.enum(
  VAT_CONDITIONS.map(({ code }) => code),
  { error: 'Elegí tu condición frente al IVA' },
)

export const argentinaPayoutDataFormSchema = z.object({
  legalName,
  taxId: digits(11, 'El CUIT tiene 11 dígitos'),
  vatCondition,
  cbu: cbuSchema,
  taxCertificate,
})

/** Lo único que se muestra después de guardar; RFC y CLABE llegan enmascarados. */
export const payoutDataSummarySchema = z.object({
  legalName: z.string(),
  taxIdMasked: z.string(),
  clabeMasked: z.string(),
  taxCertificateName: z.string(),
  status: z.literal('in_review'),
})

export const argentinaPayoutDataSummarySchema = z.object({
  legalName: z.string(),
  taxIdMasked: z.string(),
  vatCondition,
  cbuMasked: z.string(),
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

/**
 * @typedef {Object} ArgentinaPayoutDataForm
 * @property {string} legalName
 * @property {string} taxId
 * @property {'registered' | 'monotributo' | 'exempt'} vatCondition
 * @property {string} cbu
 * @property {File} taxCertificate
 */

/**
 * @typedef {Object} ArgentinaPayoutDataSummary
 * @property {string} legalName
 * @property {string} taxIdMasked
 * @property {'registered' | 'monotributo' | 'exempt'} vatCondition
 * @property {string} cbuMasked
 * @property {string} taxCertificateName
 * @property {'in_review'} status
 */

/** @typedef {PayoutDataForm | ArgentinaPayoutDataForm} AnyPayoutDataForm */
/** @typedef {PayoutDataSummary | ArgentinaPayoutDataSummary} AnyPayoutDataSummary */
