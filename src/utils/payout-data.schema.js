// Datos para cobrar: los usan la activación (spec 001), Pagos (spec 007, research D7) y Cuenta (spec 008).
import { z } from 'zod'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'

const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024
const PDF_TYPE = 'application/pdf'

const taxCertificateSchema = z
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
const clabeSchema = digits(18, 'La CLABE tiene 18 dígitos')

/** CBU o CVU de Argentina. También lo usa Pagos (spec 007). */
const cbuSchema = digits(22, 'El CBU o CVU tiene 22 dígitos')

const vatCondition = z.enum(
  VAT_CONDITIONS.map(({ code }) => code),
  { error: 'Elegí tu condición frente al IVA' },
)

/**
 * Datos para cobrar que carga el afiliado, con las claves del backend. La razón social y el RFC (o CUIT) los
 * carga Seeker. Se piden solo los que faltan (`.pick`).
 */
export const payoutFieldsSchema = z.object({
  tax_condition: z.enum(
    TAX_REGIMES.map(({ code }) => code),
    { error: 'Elegí un régimen fiscal' },
  ),
  bank_account: clabeSchema,
  tax_certificate: taxCertificateSchema,
})

export const argentinaPayoutFieldsSchema = z.object({
  tax_condition: vatCondition,
  bank_account: cbuSchema,
  tax_certificate: taxCertificateSchema,
})

/** Claves de los datos que carga el afiliado, en el orden del formulario. */
export const PAYOUT_FIELD_KEYS = ['tax_condition', 'bank_account', 'tax_certificate']

/** Respuesta de `GET portal-afiliados/{id_afiliado}/datos-cobro` y de su `activacion`. */
export const payoutDataResponseSchema = z.object({
  legal_name: z.string().nullable(),
  tax_id: z.string().nullable(),
  tax_condition: z.string().nullable(),
  tax_conditions: z.array(z.object({ id: z.string(), name: z.string() })),
  bank_account: z.string().nullable(),
  tax_certificate: z.object({ uploaded_at: z.string().nullable() }).nullable(),
  pending_bank_change: z.object({ requested_at: z.string(), expires_at: z.string() }).nullable(),
})

/**
 * Datos que carga el afiliado: solo los que faltan.
 * @typedef {Object} PayoutFieldsForm
 * @property {string} [tax_condition] Código de régimen (México) o de condición frente al IVA (Argentina).
 * @property {string} [bank_account] CLABE o CBU/CVU, sin espacios ni guiones.
 * @property {File} [tax_certificate]
 */

/** @typedef {import('zod').infer<typeof payoutDataResponseSchema>} PayoutDataResponse */
