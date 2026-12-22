import { z } from 'zod'

// Contrato: specs/006-affiliate-sales/data-model.md, con los nombres del backend. Zod descarta los campos
// que no están aquí; en los mocks, `parseExact` los rechaza. Nunca llegan porcentajes, bases, tipo de regla
// ni service charge por reserva (FR-022). Los opcionales faltan cuando la configuración los oculta (FR-009,
// FR-010).

const idSchema = z.int().positive()
const countSchema = z.int().min(0)
const amountSchema = z.number().min(0)
const namedSchema = z.object({ id: idSchema, name: z.string() })

const saleSchema = z
  .object({
    id: idSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/),
    reservation: z.object({ id: idSchema, code: z.string().nullable() }),
    // Ya enmascarado por el servidor ("J*** M."): la pantalla lo muestra tal cual (FR-007).
    customer: z.string().nullable(),
    event: namedSchema.nullable(),
    venue: namedSchema.nullable(),
    attributed: z.boolean().optional(),
    value: amountSchema.optional(),
    commission: amountSchema.optional(),
    commission_status: z.enum(['pending', 'confirmed', 'cancelled']).optional(),
  })
  .refine((sale) => (sale.commission === undefined) === (sale.commission_status === undefined), {
    message: 'La comisión y su estado llegan juntos',
  })
  .refine((sale) => sale.commission_status !== 'cancelled' || sale.commission === 0, {
    message: 'Una comisión anulada es 0',
  })

const salesTotalsSchema = z
  .object({
    sales: countSchema,
    link_sales: countSchema.optional(),
    cancelled_sales: countSchema,
    value: amountSchema.optional(),
    commission: amountSchema.optional(),
    pending: amountSchema.optional(),
  })
  .refine(({ commission, pending }) => (commission === undefined) === (pending === undefined), {
    message: 'La comisión y la parte por confirmar llegan juntas',
  })

/** Lo que la configuración oculta falta en los totales y en todas las filas a la vez. */
const PAIRED_FIELDS = [
  ['link_sales', 'attributed'],
  ['value', 'value'],
  ['commission', 'commission'],
]

export const salesPageSchema = z
  .object({
    data: z.array(saleSchema),
    summary: salesTotalsSchema,
    pagination: z.object({
      current_page: z.int().min(1),
      last_page: z.int().min(1),
      per_page: z.int().min(1),
      // Todas las filas de los filtros, incluidas las anuladas (FR-017).
      total: countSchema,
    }),
  })
  .superRefine(({ data, summary }, context) => {
    const fail = (message) => context.addIssue({ code: 'custom', message })
    if (new Set(data.map(({ id }) => id)).size !== data.length) fail('Reservas repetidas')
    for (const [totalField, saleField] of PAIRED_FIELDS) {
      const inTotals = summary[totalField] !== undefined
      if (data.some((sale) => (sale[saleField] !== undefined) !== inTotals)) {
        fail(`"${totalField}" y "${saleField}" no coinciden entre los totales y las reservas`)
      }
    }
  })

/** Del alcance del afiliado se usan solo los venues (D16). */
export const salesVenuesSchema = z.object({ venues: z.array(namedSchema) })

/** Eventos con reservas, para el filtro (D16). */
export const salesEventsSchema = z.array(namedSchema.extend({ venue_id: idSchema.nullable() }))

/** CSV que el servidor prepara aparte (D17). */
export const salesExportSchema = z.object({
  id: idSchema,
  estado: z.enum(['pending', 'processing', 'completed', 'failed', 'expired']),
})

/** @typedef {{ id: number, name: string }} Named */

/** @typedef {Named & { venue_id: number | null }} SalesEvent */

/**
 * Filtros que pide la pantalla (data-model.md). Los que están en "todos" no se envían.
 * @typedef {Object} SalesQuery
 * @property {string} [dateFrom] AAAA-MM-DD. Sin fechas, "Todas las fechas" (D15).
 * @property {string} [dateTo] AAAA-MM-DD
 * @property {number} [venueId]
 * @property {number} [eventId] Solo eventos del venue elegido.
 * @property {'all' | 'links' | 'event'} [origin] Solo si el afiliado puede elegir el origen.
 * @property {'all' | 'pending' | 'confirmed' | 'cancelled'} [status] Solo si ve la comisión.
 * @property {number} page Desde 1. No va en el CSV.
 */

/**
 * Un lugar reservado: una compra con varios lugares tiene una fila por lugar.
 * @typedef {Object} Sale
 * @property {number} id
 * @property {string} date AAAA-MM-DD HH:mm:ss, tal como se muestra (D18).
 * @property {{ id: number, code: string | null }} reservation La compra. Sin `code` se muestra `id`.
 * @property {string | null} customer Ya enmascarado ("J*** M.").
 * @property {Named | null} event
 * @property {Named | null} venue
 * @property {boolean} [attributed] Vino de un link o cupón del afiliado. Solo si puede elegir el origen.
 * @property {number} [value] Falta con "Solo comisión".
 * @property {number} [commission] Falta con "No ver comisión"; anulada = 0.
 * @property {'pending' | 'confirmed' | 'cancelled'} [commission_status] Una ajustada llega como `confirmed`
 *   (FR-011).
 */

/**
 * Totales de todas las reservas de los filtros, no solo de la página. Cuentan compras, no filas.
 * @typedef {Object} SalesTotals
 * @property {number} sales Sin las anuladas.
 * @property {number} [link_sales]
 * @property {number} cancelled_sales
 * @property {number} [value]
 * @property {number} [commission]
 * @property {number} [pending] Comisión por confirmar.
 */

/**
 * @typedef {Object} SalesPage
 * @property {Sale[]} data De la más nueva a la más vieja.
 * @property {SalesTotals} summary
 * @property {{ current_page: number, last_page: number, per_page: number, total: number }} pagination
 */

/**
 * Opciones de los filtros; cada una falta mientras carga o si falla (D16).
 * @typedef {Object} SalesScope
 * @property {Named[]} [venues]
 * @property {SalesEvent[]} [events]
 */
