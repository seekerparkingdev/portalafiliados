import { z } from 'zod'

// Contrato: specs/005-events-summary/data-model.md, con los nombres del backend. Zod descarta los campos
// que no están aquí; en los mocks, `parseExact` los rechaza. Los opcionales faltan cuando la configuración
// los oculta (FR-021).

const idSchema = z.int().positive()
const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateTimeSchema = z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
const namedSchema = z.object({ id: idSchema, name: z.string() })

/** Campos que la configuración puede ocultar: si faltan en los totales, faltan en todos los eventos. */
const OPTIONAL_FIGURES = ['link_sales', 'value', 'commission']

const figuresShape = {
  sales: countSchema,
  link_sales: countSchema.optional(),
  value: amountSchema.optional(),
  commission: amountSchema.optional(),
}

const affiliateEventSchema = z.object({
  id: idSchema,
  name: z.string(),
  date: dateTimeSchema,
  venue: namedSchema,
  parkings: z.array(namedSchema),
  status: z.enum(['upcoming', 'ongoing', 'past']),
  ...figuresShape,
})

export const eventsSummarySchema = z
  .object({
    events: z.array(affiliateEventSchema),
    summary: z.object({
      counts: z.object({ all: countSchema, upcoming: countSchema }),
      ...figuresShape,
      pending: amountSchema.optional(),
    }),
    pagination: z.object({
      current_page: z.int().min(1),
      last_page: z.int().min(1),
      per_page: z.int().min(1),
      total: countSchema,
    }),
  })
  .superRefine(({ summary, events }, context) => {
    if (new Set(events.map(({ id }) => id)).size !== events.length) {
      context.addIssue({ code: 'custom', path: ['events'], message: 'Los id deben ser únicos' })
    }
    for (const field of OPTIONAL_FIGURES) {
      const isInSummary = summary[field] !== undefined
      if (events.some((event) => (event[field] !== undefined) !== isInSummary)) {
        context.addIssue({
          code: 'custom',
          path: ['events'],
          message: `${field} debe estar en los totales y en todos los eventos, o en ninguno`,
        })
      }
    }
  })

/** Del alcance del afiliado se usan solo los venues (D16). */
export const eventVenuesSchema = z.object({ venues: z.array(namedSchema) })

/** @typedef {'upcoming' | 'ongoing' | 'past'} EventStatus Lo decide el sistema de Seeker (D5). */

/** @typedef {{ id: number, name: string }} Named */

/**
 * Lo que elige la persona. Cada evento está en un solo `when` (FR-013).
 * @typedef {object} EventsQuery
 * @property {EventStatus} when
 * @property {number} [venueId] Sin él, "Todos mis venues".
 * @property {number} page Desde 1.
 */

/**
 * @typedef {object} AffiliateEvent
 * @property {number} id Va en `/ventas?evento=<id>`.
 * @property {string} name
 * @property {string} date AAAA-MM-DD HH:mm:ss. Se muestra solo el día (D15).
 * @property {Named} venue
 * @property {Named[]} parkings Solo los visibles para el afiliado; puede no tener.
 * @property {EventStatus} status
 * @property {number} sales
 * @property {number} [link_sales] Solo si comparte links y ve todas las ventas (FR-006).
 * @property {number} [value] Salvo con "Solo comisión", como Mi panel (FR-008).
 * @property {number} [commission] Salvo con "No ver comisión" (FR-008).
 */

/**
 * Para los filtros elegidos, en todas las páginas, salvo `counts`, que cuenta todos los estados del venue.
 * @typedef {object} EventsTotals
 * @property {{ all: number, upcoming: number }} counts
 * @property {number} sales
 * @property {number} [link_sales]
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number} [pending] Comisión por confirmar: sin check-in o dentro de las 48 h (FR-012).
 */

/**
 * @typedef {object} EventsSummary
 * @property {AffiliateEvent[]} events La página pedida, ya ordenada (FR-009).
 * @property {EventsTotals} summary
 * @property {{ current_page: number, last_page: number, per_page: number, total: number }} pagination
 */
