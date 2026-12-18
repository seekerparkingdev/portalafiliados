import { z } from 'zod'

// Contrato: specs/006-affiliate-sales/data-model.md. Zod descarta los campos que no están aquí; en los
// mocks, `parseExact` los rechaza. Nunca llegan porcentajes, bases, tipo de regla ni service charge por
// reserva (FR-022). Los opcionales faltan cuando la configuración los oculta (FR-009, FR-010).

const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const dateTimeSchema = z.iso.datetime({ offset: true })
const namedSchema = z.object({ id: z.string().min(1), name: z.string().min(1) })

export const saleOriginSchema = z.enum(['links', 'event'])
export const commissionStatusSchema = z.enum(['pending', 'confirmed', 'cancelled'])

const saleSchema = z
  .object({
    id: z.string().min(1),
    code: z.string().min(1),
    createdAt: dateTimeSchema,
    event: namedSchema.optional(),
    venue: namedSchema,
    // Ya enmascarado por el servidor ("J*** M."): la pantalla lo muestra tal cual (FR-007).
    customer: z.string().min(1),
    origin: saleOriginSchema.optional(),
    amount: amountSchema.optional(),
    commission: amountSchema.optional(),
    commissionStatus: commissionStatusSchema.optional(),
  })
  .refine(({ commission, commissionStatus }) => (commission === undefined) === (commissionStatus === undefined), {
    message: 'La comisión y su estado llegan juntos',
  })
  .refine(({ commission, commissionStatus }) => commissionStatus !== 'cancelled' || commission === 0, {
    message: 'Una comisión anulada es 0',
  })

const salesTotalsSchema = z
  .object({
    // Sin las anuladas (FR-018).
    reservations: countSchema,
    cancelledReservations: countSchema,
    linkReservations: countSchema.optional(),
    value: amountSchema.optional(),
    commission: amountSchema.optional(),
    pendingCommission: amountSchema.optional(),
  })
  .refine(({ commission, pendingCommission }) => (commission === undefined) === (pendingCommission === undefined), {
    message: 'La comisión y la parte por confirmar llegan juntas',
  })

/** Lo que la configuración oculta falta en los totales y en todas las filas a la vez. */
const PAIRED_FIELDS = [
  ['linkReservations', 'origin'],
  ['value', 'amount'],
  ['commission', 'commission'],
]

export const salesPageSchema = z
  .object({
    totals: salesTotalsSchema,
    sales: z.array(saleSchema),
    page: z.int().min(1),
    pageSize: z.int().min(1),
    // Todas las filas de los filtros, incluidas las anuladas (FR-017).
    totalRows: countSchema,
    updatedAt: dateTimeSchema,
  })
  .superRefine(({ totals, sales, pageSize, totalRows }, context) => {
    const fail = (message) => context.addIssue({ code: 'custom', message })
    if (new Set(sales.map(({ id }) => id)).size !== sales.length) fail('Reservas repetidas')
    if (sales.length > pageSize) fail('Más reservas que el tamaño de la página')
    if (totalRows < sales.length) fail('Menos filas en total que en la página')
    for (const [totalField, saleField] of PAIRED_FIELDS) {
      const inTotals = totals[totalField] !== undefined
      if (sales.some((sale) => (sale[saleField] !== undefined) !== inTotals)) {
        fail(`"${totalField}" y "${saleField}" no coinciden entre los totales y las reservas`)
      }
    }
  })

/** Venues y eventos del alcance, para los filtros (D6). Misma operación que Mi panel. */
export const salesScopeSchema = z.object({
  venues: z.array(namedSchema),
  events: z.array(namedSchema.extend({ venueId: z.string().min(1) })),
})

/**
 * Filtros que pide la pantalla (data-model.md). Los que están en "todos" no se envían.
 * @typedef {Object} SalesQuery
 * @property {string} dateFrom AAAA-MM-DD
 * @property {string} dateTo AAAA-MM-DD
 * @property {string} [venueId]
 * @property {string} [eventId] Solo eventos del venue elegido.
 * @property {'all' | 'links' | 'event'} [origin] Solo si el afiliado puede elegir el origen.
 * @property {'all' | 'pending' | 'confirmed' | 'cancelled'} [status] Solo si ve la comisión.
 * @property {number} page Desde 1. No va en el CSV.
 */

/**
 * Una reserva.
 * @typedef {Object} Sale
 * @property {string} id
 * @property {string} code Número de reserva ("SK-884120"); la pantalla le agrega "#".
 * @property {string} createdAt Fecha y hora ISO con zona.
 * @property {{ id: string, name: string }} [event] Falta si la reserva no tiene evento.
 * @property {{ id: string, name: string }} venue
 * @property {string} customer Ya enmascarado ("J*** M.").
 * @property {'links' | 'event'} [origin] `links`: por link o cupón del afiliado. Solo si puede elegir el origen.
 * @property {number} [amount] Falta con "Solo comisión".
 * @property {number} [commission] Falta con "No ver comisión"; anulada = 0.
 * @property {'pending' | 'confirmed' | 'cancelled'} [commissionStatus] Liquidada, pagada o ajustada llegan
 *   como `confirmed` (FR-011).
 */

/**
 * Totales de todas las reservas de los filtros, no solo de la página.
 * @typedef {Object} SalesTotals
 * @property {number} reservations Sin las anuladas.
 * @property {number} cancelledReservations
 * @property {number} [linkReservations]
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number} [pendingCommission]
 */

/**
 * @typedef {Object} SalesPage
 * @property {SalesTotals} totals
 * @property {Sale[]} sales De la más nueva a la más vieja.
 * @property {number} page
 * @property {number} pageSize 50.
 * @property {number} totalRows Incluye las anuladas.
 * @property {string} updatedAt Cuándo se calcularon las cifras (FR-019).
 */

/**
 * @typedef {Object} SalesScope
 * @property {{ id: string, name: string }[]} venues
 * @property {{ id: string, name: string, venueId: string }[]} events
 */
