import { z } from 'zod'
import { payoutCountry } from '@/config/payout-country'
import { cbuSchema, clabeSchema, legalNameSchema } from '@/utils/payout-data.schema'

// Contrato: specs/007-affiliate-payments/data-model.md. Zod descarta los campos que no están aquí; en los
// mocks, `parseExact` los rechaza. Nunca llegan porcentajes, bases ni forma de cálculo de la comisión
// (FR-028), ni la cuenta, el RFC o el CUIT completos de la persona (FR-021).

const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateSchema = z.iso.date()
const dateTimeSchema = z.iso.datetime({ offset: true })

const MAX_FILE_BYTES = 10 * 1024 * 1024
export const HISTORY_PAGE_SIZE = 12

/** Liquidaciones abiertas: todavía no se pagaron ni se acumularon (FR-007). */
export const OPEN_STATUSES = ['awaiting_invoice', 'in_review', 'rejected', 'ready']

export const settlementStatusSchema = z.enum([
  'awaiting_invoice',
  'in_review',
  'rejected',
  'ready',
  'paid',
  'accumulated',
])

const periodSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('month'), month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) }),
  z.object({ type: z.literal('fortnight'), from: dateSchema, to: dateSchema }),
  z.object({ type: z.literal('event'), eventName: z.string().min(1) }),
])

const settlementRowShape = {
  id: z.string().min(1),
  period: periodSchema,
  salesCount: countSchema,
  amount: amountSchema,
  status: settlementStatusSchema,
  invoiceName: z.string().min(1).nullable(),
  paidAt: dateSchema.nullable(),
  hasReceipt: z.boolean(),
  isOpen: z.boolean(),
}

/** @param {{ status: string, isOpen: boolean }} settlement */
const isOpenConsistent = ({ status, isOpen }) => isOpen === OPEN_STATUSES.includes(status)
const OPEN_MESSAGE = 'Abierta solo con awaiting_invoice, in_review, rejected o ready'

const settlementRowSchema = z.object(settlementRowShape).refine(isOpenConsistent, OPEN_MESSAGE)

const billingDataSchema = z.object({
  legalName: z.string().min(1),
  taxId: z.string().min(1),
  concept: z.string().min(1),
  amount: amountSchema,
  addsVat: z.boolean(),
  // Solo México.
  cfdiUse: z.string().min(1).optional(),
})

export const settlementSchema = z
  .object({
    ...settlementRowShape,
    closedAt: dateSchema,
    requiresInvoice: z.boolean(),
    invoice: z
      .object({ name: z.string().min(1), uploadedAt: dateTimeSchema, canReplace: z.boolean() })
      .nullable(),
    rejectionReason: z.string().min(1).nullable(),
    payment: z
      .object({
        paidAt: dateSchema,
        method: z.enum(['transfer']),
        reference: z.string().min(1),
        hasReceipt: z.boolean(),
      })
      .nullable(),
    minimumAmount: amountSchema.nullable(),
    billingData: billingDataSchema.nullable(),
  })
  .refine(isOpenConsistent, OPEN_MESSAGE)
  .refine(({ status, rejectionReason }) => (status === 'rejected') === (rejectionReason !== null), {
    message: 'El motivo llega solo con rejected',
  })
  .refine(({ status, payment }) => (status === 'paid') === (payment !== null), {
    message: 'El pago llega solo con paid',
  })
  .refine(({ status, minimumAmount }) => (status === 'accumulated') === (minimumAmount !== null), {
    message: 'El mínimo llega solo con accumulated',
  })

export const settlementsPageSchema = z
  .object({
    canManage: z.boolean(),
    featured: settlementSchema.nullable(),
    otherOpenCount: countSchema,
    hasUnseenPayment: z.boolean(),
    collectedThisYear: amountSchema,
    year: z.int(),
    items: z.array(settlementRowSchema),
    page: z.int().min(1),
    pageSize: z.literal(HISTORY_PAGE_SIZE),
    totalRows: countSchema,
  })
  .refine(({ items }) => new Set(items.map(({ id }) => id)).size === items.length, {
    message: 'Ids únicos',
  })
  .refine(({ items, pageSize, totalRows }) => items.length <= pageSize && totalRows >= items.length, {
    message: 'La página no supera su tamaño',
  })

export const payoutAccountSchema = z
  .object({
    status: z.enum(['pending', 'active', 'awaiting_confirmation', 'on_hold']),
    kind: z.enum(['clabe', 'cbu']),
    lastDigits: z.string().regex(/^\d{4}$/).nullable(),
    holdUntil: dateTimeSchema.nullable(),
  })
  .refine(({ status, lastDigits }) => (status === 'pending') === (lastDigits === null), {
    message: 'Sin cuenta solo con pending',
  })

export const paymentsAttentionSchema = z.object({ hasAttention: z.boolean() })

const pdfSchema = z
  .instanceof(File, { error: 'Subí tu factura en PDF.' })
  .refine((file) => file.type === 'application/pdf', 'Subí tu factura en PDF.')
  .refine((file) => file.size <= MAX_FILE_BYTES, 'El archivo supera los 10 MB.')

// Los navegadores informan tipos distintos para el XML: se revisa la extensión (research D5).
const xmlSchema = z
  .instanceof(File, { error: 'Falta el XML (CFDI) de tu factura.' })
  .refine((file) => /\.xml$/i.test(file.name), 'El CFDI tiene que ser un archivo XML.')
  .refine((file) => file.size <= MAX_FILE_BYTES, 'El archivo supera los 10 MB.')

/** México: PDF y XML (FR-015). */
export const mexicoInvoiceFormSchema = z.object({ pdf: pdfSchema, xml: xmlSchema })
/** Argentina: solo PDF (FR-015). */
export const argentinaInvoiceFormSchema = z.object({ pdf: pdfSchema })

export const clabeFormSchema = z.object({ clabe: clabeSchema })
export const cbuFormSchema = z.object({ cbu: cbuSchema })

/**
 * "Completar datos para cobrar": los campos de la activación (nombres del backend) más la razón social y el
 * RFC o CUIT, del país de la publicación.
 */
export const payoutDataFormSchema = payoutCountry.schema.extend({
  legal_name: legalNameSchema,
  tax_id: payoutCountry.taxIdSchema,
})

/**
 * @typedef {'awaiting_invoice' | 'in_review' | 'rejected' | 'ready' | 'paid' | 'accumulated'} SettlementStatus
 */

/**
 * @typedef {{ type: 'month', month: string }
 *   | { type: 'fortnight', from: string, to: string }
 *   | { type: 'event', eventName: string }} Period Mes, quincena o evento (FR-019).
 */

/**
 * Fila del historial.
 * @typedef {Object} SettlementRow
 * @property {string} id
 * @property {Period} period
 * @property {number} salesCount
 * @property {number} amount
 * @property {SettlementStatus} status
 * @property {string | null} invoiceName
 * @property {string | null} paidAt AAAA-MM-DD
 * @property {boolean} hasReceipt
 * @property {boolean} isOpen `awaiting_invoice`, `in_review`, `rejected` o `ready`.
 */

/**
 * Datos de Seeker para facturar.
 * @typedef {Object} BillingData
 * @property {string} legalName
 * @property {string} taxId RFC o CUIT de Seeker.
 * @property {string} concept
 * @property {number} amount
 * @property {boolean} addsVat
 * @property {string} [cfdiUse] Solo México.
 */

/**
 * Liquidación completa: la de la tarjeta.
 * @typedef {SettlementRow & {
 *   closedAt: string,
 *   requiresInvoice: boolean,
 *   invoice: { name: string, uploadedAt: string, canReplace: boolean } | null,
 *   rejectionReason: string | null,
 *   payment: { paidAt: string, method: 'transfer', reference: string, hasReceipt: boolean } | null,
 *   minimumAmount: number | null,
 *   billingData: BillingData | null,
 * }} Settlement
 */

/**
 * @typedef {Object} SettlementsPage
 * @property {boolean} canManage Admin y Finanzas: subir facturas y editar la cuenta (FR-003).
 * @property {Settlement | null} featured La abierta más antigua o, sin abiertas, la más reciente.
 * @property {number} otherOpenCount
 * @property {boolean} hasUnseenPayment Hay un pago que la persona todavía no vio (FR-033).
 * @property {number} collectedThisYear
 * @property {number} year
 * @property {SettlementRow[]} items
 * @property {number} page
 * @property {number} pageSize
 * @property {number} totalRows
 */

/**
 * Cuenta de cobro, siempre enmascarada.
 * @typedef {Object} PayoutAccount
 * @property {'pending' | 'active' | 'awaiting_confirmation' | 'on_hold'} status
 * @property {'clabe' | 'cbu'} kind
 * @property {string | null} lastDigits
 * @property {string | null} holdUntil Fecha y hora hasta la que los pagos quedan en espera.
 */

/** @typedef {{ pdf: File, xml?: File }} InvoiceForm */

/**
 * @typedef {import('@/utils/payout-data.schema').PayoutFieldsForm & { legal_name: string, tax_id: string }} PayoutDataForm
 */
