import { z } from 'zod'

// Contrato: specs/005-events-summary/data-model.md. Zod descarta los campos que no están aquí; en los
// mocks, `parseExact` los rechaza. Nunca llegan porcentajes, bases, tipo de regla ni service charge por
// reserva (FR-020). Los opcionales faltan cuando la configuración los oculta (FR-021).

const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateSchema = z.iso.date()
const namedSchema = z.object({ id: z.string().min(1), name: z.string().min(1) })

export const eventStatusSchema = z.enum(['upcoming', 'ongoing', 'finished'])

/** Campos que la configuración puede ocultar: si faltan en los totales, faltan en todos los eventos. */
const OPTIONAL_FIGURES = ['linkReservations', 'value', 'commission']

const affiliateEventSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().min(1),
    dateFrom: dateSchema,
    dateTo: dateSchema,
    venueName: z.string().min(1),
    parkingLots: z.array(namedSchema).min(1),
    status: eventStatusSchema,
    reservations: countSchema,
    linkReservations: countSchema.optional(),
    value: amountSchema.optional(),
    commission: amountSchema.optional(),
  })
  .refine(({ dateFrom, dateTo }) => dateTo >= dateFrom, {
    path: ['dateTo'],
    message: 'dateTo debe ser igual o posterior a dateFrom',
  })

const eventsTotalsSchema = z.object({
  events: countSchema,
  upcoming: countSchema,
  reservations: countSchema,
  linkReservations: countSchema.optional(),
  value: amountSchema.optional(),
  commission: amountSchema.optional(),
  pendingCommission: amountSchema.optional(),
})

export const eventsSummarySchema = z
  .object({
    updatedAt: z.iso.datetime({ offset: true }),
    includesServiceCharge: z.boolean(),
    venues: z.array(namedSchema),
    totals: eventsTotalsSchema,
    events: z.array(affiliateEventSchema),
  })
  .superRefine(({ totals, events }, context) => {
    if (new Set(events.map(({ id }) => id)).size !== events.length) {
      context.addIssue({ code: 'custom', path: ['events'], message: 'Los id deben ser únicos' })
    }
    for (const field of OPTIONAL_FIGURES) {
      const isInTotals = totals[field] !== undefined
      if (events.some((event) => (event[field] !== undefined) !== isInTotals)) {
        context.addIssue({
          code: 'custom',
          path: ['events'],
          message: `${field} debe estar en los totales y en todos los eventos, o en ninguno`,
        })
      }
    }
  })

/** @typedef {'upcoming' | 'ongoing' | 'finished'} EventStatus Lo decide el sistema de Seeker (D5). */

/**
 * Lo que se pide. `upcoming` trae próximos y en curso (FR-013).
 * @typedef {object} EventsQuery
 * @property {EventStatus} status
 * @property {string} [venueId] Sin él, "Todos mis venues".
 */

/**
 * @typedef {object} AffiliateEvent
 * @property {string} id Va en `/ventas?evento=<id>`.
 * @property {string} name
 * @property {string} dateFrom AAAA-MM-DD.
 * @property {string} dateTo AAAA-MM-DD; igual a `dateFrom` en un evento de un día.
 * @property {string} venueName
 * @property {{ id: string, name: string }[]} parkingLots Solo los visibles para el afiliado.
 * @property {EventStatus} status
 * @property {number} reservations
 * @property {number} [linkReservations] Solo si comparte links y ve todas las ventas (FR-006).
 * @property {number} [value] Salvo con "Solo comisión", como Mi panel (FR-008).
 * @property {number} [commission] Salvo con "No ver comisión" (FR-008).
 */

/**
 * Para los filtros elegidos, salvo `events` y `upcoming`, que cuentan todos los estados del venue.
 * @typedef {object} EventsTotals
 * @property {number} events Próximos, en curso y terminados en los últimos 12 meses.
 * @property {number} upcoming Próximos y en curso.
 * @property {number} reservations
 * @property {number} [linkReservations]
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number} [pendingCommission] Por confirmar: sin check-in o dentro de las 48 h (FR-012).
 */

/**
 * @typedef {object} EventsSummary
 * @property {string} updatedAt Cuándo se calcularon las cifras (FR-022).
 * @property {boolean} includesServiceCharge Cambia la nota y "sin service charge" (FR-010).
 * @property {{ id: string, name: string }[]} venues Del alcance, para el filtro.
 * @property {EventsTotals} totals
 * @property {AffiliateEvent[]} events Ya filtrados y ordenados (FR-009).
 */
