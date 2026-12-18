import { z } from 'zod'
import { getOldestStart } from '@/utils/period'

const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateSchema = z.iso.date()
const yearMonthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)

// En todos los esquemas, Zod descarta los campos que no están aquí. Los opcionales faltan cuando la
// configuración los oculta o no hay dato.

export const affiliateScopeSchema = z.object({
  venues: z.array(z.object({ id: z.string(), name: z.string() })),
  events: z.array(z.object({ id: z.string(), name: z.string(), venueId: z.string() })),
})

const mainLinkSchema = z.object({
  url: z.url(),
  code: z.string().min(1),
  discount: z
    .object({ type: z.enum(['percentage', 'amount']), value: amountSchema })
    .optional(),
})

const paymentsSchema = z.object({
  toCollect: amountSchema,
  pending: amountSchema,
  cancelled: amountSchema,
  collectedThisYear: amountSchema.nullable(),
  year: z.int(),
  collectMonth: yearMonthSchema.optional(),
  salesMonth: yearMonthSchema.optional(),
})

const indicatorsSchema = z.object({
  clicks: countSchema,
  registrations: countSchema,
  sales: countSchema,
  value: amountSchema.optional(),
  commission: amountSchema.optional(),
  clicksChange: z.number().optional(),
  salesChange: z.number().optional(),
  registrationRate: amountSchema.optional(),
  averageTicket: amountSchema.optional(),
})

const chartSchema = z.object({
  groupBy: z.enum(['week', 'month']),
  points: z.array(
    z.object({ start: dateSchema, sales: countSchema, registrations: countSchema }),
  ),
})

const venueRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  clicks: countSchema,
  sales: countSchema,
  value: amountSchema.optional(),
  linkUrl: z.url().optional(),
})

const eventRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  venueName: z.string(),
  dateFrom: dateSchema.optional(),
  dateTo: dateSchema.optional(),
  isFinished: z.boolean(),
  sales: countSchema,
  value: amountSchema.optional(),
  linkUrl: z.url().optional(),
})

export const dashboardSchema = z.object({
  // No dependen de los filtros.
  mainLink: mainLinkSchema.optional(),
  linkSalesThisMonth: countSchema.optional(),
  hasSales: z.boolean(),
  payments: paymentsSchema.optional(),
  updatedAt: z.iso.datetime({ offset: true }),
  // Dependen de los filtros.
  indicators: indicatorsSchema,
  chart: chartSchema,
  venues: z.array(venueRowSchema),
  events: z.array(eventRowSchema),
})

/**
 * Opciones de los filtros.
 * @typedef {Object} AffiliateScope
 * @property {{ id: string, name: string }[]} venues
 * @property {{ id: string, name: string, venueId: string }[]} events
 */

/**
 * @typedef {Object} DashboardFilters
 * @property {'week' | 'month' | 'custom'} period
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 * @property {'week' | 'month'} groupBy Solo cambia el gráfico.
 * @property {string} [venueId]
 * @property {string} [eventId]
 * @property {'all' | 'links'} [origin] Solo si el afiliado puede elegirlo.
 */

/**
 * @typedef {Object} MainLink
 * @property {string} url
 * @property {string} code
 * @property {{ type: 'percentage' | 'amount', value: number }} [discount] Del cliente, no la comisión.
 */

/**
 * @typedef {Object} Payments
 * @property {number} toCollect
 * @property {number} pending
 * @property {number} cancelled Llega positivo.
 * @property {number | null} collectedThisYear `null` mientras no se informa.
 * @property {number} year
 * @property {string} [collectMonth] AAAA-MM
 * @property {string} [salesMonth] AAAA-MM
 */

/**
 * @typedef {Object} Indicators
 * @property {number} clicks
 * @property {number} registrations
 * @property {number} sales
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number} [clicksChange] 0.12 es +12 %.
 * @property {number} [salesChange]
 * @property {number} [registrationRate] Parte de los clicks.
 * @property {number} [averageTicket]
 */

/**
 * @typedef {Object} Chart
 * @property {'week' | 'month'} groupBy
 * @property {{ start: string, sales: number, registrations: number }[]} points
 */

/**
 * @typedef {Object} VenueRow
 * @property {string} id
 * @property {string} name
 * @property {number} clicks
 * @property {number} sales
 * @property {number} [value]
 * @property {string} [linkUrl]
 */

/**
 * @typedef {Object} EventRow
 * @property {string} id
 * @property {string} name
 * @property {string} venueName
 * @property {string} [dateFrom]
 * @property {string} [dateTo]
 * @property {boolean} isFinished
 * @property {number} sales
 * @property {number} [value]
 * @property {string} [linkUrl]
 */

/**
 * @typedef {Object} Dashboard
 * @property {MainLink} [mainLink]
 * @property {number} [linkSalesThisMonth]
 * @property {boolean} hasSales
 * @property {Payments} [payments]
 * @property {string} updatedAt
 * @property {Indicators} indicators
 * @property {Chart} chart
 * @property {VenueRow[]} venues
 * @property {EventRow[]} events
 */

/**
 * Formulario de "Personalizado" (A3, FR-010). Cada error va en el campo que lo causa.
 * @param {string} today AAAA-MM-DD, en la zona horaria del país.
 */
export const createCustomRangeSchema = (today) =>
  z
    .object({ dateFrom: z.string(), dateTo: z.string() })
    .superRefine(({ dateFrom, dateTo }, context) => {
      /** @param {'dateFrom' | 'dateTo'} path @param {string} message */
      const fail = (path, message) => context.addIssue({ code: 'custom', path: [path], message })

      if (!dateFrom || !dateTo) {
        if (!dateFrom) fail('dateFrom', 'Elegí las dos fechas.')
        if (!dateTo) fail('dateTo', 'Elegí las dos fechas.')
        return
      }
      // Las fechas AAAA-MM-DD se comparan bien como texto.
      if (dateFrom > today || dateTo > today) {
        if (dateFrom > today) fail('dateFrom', 'No se pueden elegir fechas futuras.')
        if (dateTo > today) fail('dateTo', 'No se pueden elegir fechas futuras.')
        return
      }
      if (dateTo < dateFrom) {
        fail('dateTo', 'La fecha de fin no puede ser anterior a la de inicio.')
        return
      }
      if (dateFrom < getOldestStart(dateTo)) fail('dateFrom', 'Elegí un período de hasta 12 meses.')
    })

/**
 * @typedef {Object} CustomRange
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 */
