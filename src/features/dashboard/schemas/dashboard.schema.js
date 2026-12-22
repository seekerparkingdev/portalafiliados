import { z } from 'zod'

const idSchema = z.int()
const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateSchema = z.iso.date()
const dateTimeSchema = z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)
const linkUrlSchema = z.url().nullable()

// Respuestas del backend, con sus nombres. En todos los esquemas, Zod descarta los campos que no están aquí.
// Los opcionales faltan cuando la configuración los oculta; `null` es que no hay dato.

export const affiliateScopeSchema = z.object({
  venues: z.array(z.object({ id: idSchema, name: z.string() })),
  events: z.array(z.object({ id: idSchema, name: z.string(), venue_id: idSchema })),
})

const mainLinkSchema = z.object({
  url: z.url(),
  code: z.string().min(1),
  discount: z.object({ type: z.enum(['percentage', 'fixed']), value: amountSchema }).nullable(),
})

const paymentsSchema = z.object({
  to_collect: amountSchema,
  pending: amountSchema,
  cancelled: amountSchema,
  collected_year: amountSchema.nullable(),
  collect_month: yearMonthSchema.nullable(),
  sales_month: yearMonthSchema.nullable(),
})

const indicatorsSchema = z.object({
  clicks: countSchema,
  registrations: countSchema,
  sales: countSchema,
  value: amountSchema.optional(),
  commission: amountSchema.optional(),
  clicks_change: z.number().nullable(),
  sales_change: z.number().nullable(),
  registration_rate: amountSchema.nullable(),
  average_ticket: amountSchema.nullable().optional(),
})

const chartSchema = z.object({
  group_by: z.enum(['week', 'month']),
  points: z.array(
    z.object({ start: dateSchema, sales: countSchema, registrations: countSchema }),
  ),
})

const venueRowSchema = z.object({
  id: idSchema,
  name: z.string(),
  clicks: countSchema,
  sales: countSchema,
  value: amountSchema.optional(),
  link_url: linkUrlSchema,
})

const eventRowSchema = z.object({
  id: idSchema,
  name: z.string(),
  date: dateTimeSchema,
  status: z.enum(['upcoming', 'ongoing', 'past']),
  sales: countSchema,
  value: amountSchema.optional(),
  link_url: linkUrlSchema,
})

export const dashboardSchema = z.object({
  // No dependen de los filtros.
  main_link: mainLinkSchema.nullable(),
  link_sales_this_month: countSchema.nullable(),
  has_sales: z.boolean(),
  payments: paymentsSchema.nullable(),
  // Dependen de los filtros.
  indicators: indicatorsSchema,
  chart: chartSchema,
  venues: z.array(venueRowSchema),
  events: z.array(eventRowSchema),
})

/**
 * Opciones de los filtros.
 * @typedef {Object} AffiliateScope
 * @property {{ id: number, name: string }[]} venues
 * @property {{ id: number, name: string, venue_id: number }[]} events
 */

/**
 * Filtros elegidos en la página; `api/` los pasa a los parámetros del backend.
 * @typedef {Object} DashboardFilters
 * @property {'week' | 'month' | 'custom'} period
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 * @property {'week' | 'month'} groupBy Solo cambia el gráfico.
 * @property {number} [venueId]
 * @property {number} [eventId]
 * @property {'all' | 'links'} [origin] Solo si el afiliado puede elegirlo.
 */

/**
 * @typedef {Object} MainLink
 * @property {string} url
 * @property {string} code
 * @property {{ type: 'percentage' | 'fixed', value: number } | null} discount Del cliente, no la comisión.
 */

/**
 * @typedef {Object} Payments
 * @property {number} to_collect
 * @property {number} pending
 * @property {number} cancelled Llega positivo.
 * @property {number | null} collected_year `null` mientras no se informa.
 * @property {string | null} collect_month AAAA-MM; `null` si no cobra por mes.
 * @property {string | null} sales_month AAAA-MM en que se confirmaron las comisiones a cobrar.
 */

/**
 * @typedef {Object} Indicators
 * @property {number} clicks
 * @property {number} registrations
 * @property {number} sales
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number | null} clicks_change En %: 12.5 es +12,5 %.
 * @property {number | null} sales_change
 * @property {number | null} registration_rate Parte de los clicks, en %.
 * @property {number | null} [average_ticket]
 */

/**
 * @typedef {Object} Chart
 * @property {'week' | 'month'} group_by
 * @property {{ start: string, sales: number, registrations: number }[]} points
 */

/**
 * @typedef {Object} VenueRow
 * @property {number} id
 * @property {string} name
 * @property {number} clicks
 * @property {number} sales
 * @property {number} [value]
 * @property {string | null} link_url
 */

/**
 * @typedef {Object} EventRow
 * @property {number} id
 * @property {string} name
 * @property {string} date AAAA-MM-DD HH:mm:ss
 * @property {'upcoming' | 'ongoing' | 'past'} status
 * @property {number} sales
 * @property {number} [value]
 * @property {string | null} link_url
 */

/**
 * @typedef {Object} Dashboard
 * @property {MainLink | null} main_link
 * @property {number | null} link_sales_this_month
 * @property {boolean} has_sales
 * @property {Payments | null} payments
 * @property {Indicators} indicators
 * @property {Chart} chart
 * @property {VenueRow[]} venues
 * @property {EventRow[]} events
 */
