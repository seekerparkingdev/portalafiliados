import { z } from 'zod'

// Contrato: specs/004-affiliate-links/data-model.md. Zod descarta los campos que no están aquí; en los
// mocks, `parseExact` los rechaza. Nunca llegan montos, porcentajes ni bases de comisión (FR-026).

const countSchema = z.int().min(0)
const dateSchema = z.iso.date()

const affiliateLinkSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(['main', 'venue', 'event']),
    name: z.string().min(1),
    venueName: z.string().min(1).optional(),
    dateFrom: dateSchema.optional(),
    dateTo: dateSchema.optional(),
    url: z.url(),
    slug: z.string().min(1),
    discount: z
      .object({ type: z.enum(['percentage', 'amount']), value: z.number().positive() })
      .optional(),
    expiresAt: dateSchema.optional(),
    status: z.enum(['active', 'expiring', 'expired', 'paused']),
    attribution: z.enum(['commission', 'tracking']),
    clicks: countSchema,
    registrations: countSchema,
    sales: countSchema,
    shareMessage: z.string().min(1),
  })
  .superRefine((link, context) => {
    // Venue y fechas solo en eventos.
    if (link.kind === 'event') return
    for (const field of ['venueName', 'dateFrom', 'dateTo']) {
      if (link[field] !== undefined) {
        context.addIssue({ code: 'custom', path: [field], message: 'Solo en links de eventos' })
      }
    }
  })

export const affiliateLinksSchema = z
  .object({
    links: z.array(affiliateLinkSchema),
    updatedAt: z.iso.datetime({ offset: true }),
  })
  .superRefine(({ links }, context) => {
    if (links.filter(({ kind }) => kind === 'main').length > 1) {
      context.addIssue({ code: 'custom', path: ['links'], message: 'Como mucho un link principal' })
    }
    if (new Set(links.map(({ id }) => id)).size !== links.length) {
      context.addIssue({ code: 'custom', path: ['links'], message: 'Los id deben ser únicos' })
    }
  })

/**
 * @typedef {'active' | 'expiring' | 'expired' | 'paused'} LinkStatus `expiring`: vence en 7 días o
 * menos. Lo decide el sistema de Seeker.
 */

/**
 * @typedef {object} AffiliateLink
 * @property {string} id Único dentro del afiliado.
 * @property {'main' | 'venue' | 'event'} kind Como mucho un `main`.
 * @property {string} name Venue o evento; en `main`, el del afiliado.
 * @property {string} [venueName] Solo en `event`.
 * @property {string} [dateFrom] AAAA-MM-DD. Solo en `event`.
 * @property {string} [dateTo] AAAA-MM-DD. Ausente si dura un día.
 * @property {string} url Link corto.
 * @property {string} slug Última parte del link; da nombre a los archivos.
 * @property {{ type: 'percentage' | 'amount', value: number }} [discount] Del cliente, no la comisión.
 * Ausente si no tiene, si el afiliado está en pausa o si el link está vencido o pausado.
 * @property {string} [expiresAt] AAAA-MM-DD. Ausente si no vence.
 * @property {LinkStatus} status
 * @property {'commission' | 'tracking'} attribution "Genera comisión" o "Solo seguimiento".
 * @property {number} clicks Totales desde que se creó el link; sin bots.
 * @property {number} registrations
 * @property {number} sales
 * @property {string} shareMessage Mensaje listo, con el link corto al final.
 */

/**
 * @typedef {object} AffiliateLinks
 * @property {AffiliateLink[]} links Ya ordenados (FR-008).
 * @property {string} updatedAt Última actualización de las cifras.
 */

/** @typedef {'qr-png' | 'qr-svg' | 'story'} LinkFile */
