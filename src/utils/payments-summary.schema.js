import { z } from 'zod'

const amountSchema = z.number().min(0)
const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)

/** Montos de las comisiones: `payments` de Mi panel (spec 003) y `GET pagos` (spec 007). */
export const paymentsSummarySchema = z.object({
  to_collect: amountSchema,
  pending: amountSchema,
  cancelled: amountSchema,
  collected_year: amountSchema.nullable(),
  collect_month: yearMonthSchema.nullable(),
  sales_month: yearMonthSchema.nullable(),
})

/**
 * @typedef {Object} PaymentsSummary
 * @property {number} to_collect
 * @property {number} pending
 * @property {number} cancelled Llega positivo.
 * @property {number | null} collected_year `null` mientras no se informa.
 * @property {string | null} collect_month AAAA-MM; `null` si no cobra por mes.
 * @property {string | null} sales_month AAAA-MM en que se confirmaron las comisiones a cobrar.
 */
