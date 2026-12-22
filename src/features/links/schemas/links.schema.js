import { z } from 'zod'

// Contrato del backend: specs/004-affiliate-links/data-model.md. Zod descarta los campos que no están
// aquí. Nunca llegan montos, porcentajes ni bases de comisión (FR-026).

const countSchema = z.int().min(0)
const namedSchema = z.object({ id: z.int(), name: z.string().min(1) })
// AAAA-MM-DD HH:mm:ss, sin zona horaria.
const dateTimeSchema = z.string().regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)

const affiliateLinkSchema = z.object({
  id: z.int(),
  is_main: z.boolean(),
  destination: z.object({
    type: z.enum(['affiliate', 'venue', 'event']),
    venue: namedSchema.nullable(),
    event: namedSchema.extend({ date: dateTimeSchema.nullable() }).nullable(),
  }),
  url: z.url(),
  discount: z.object({ type: z.enum(['percentage', 'fixed']), value: z.number().positive() }).nullable(),
  expires_at: dateTimeSchema.nullable(),
  status: z.enum(['active', 'expiring', 'expired', 'paused', 'cancelled']),
  generates_commission: z.boolean(),
  metrics: z.object({ clicks: countSchema, registrations: countSchema, sales: countSchema }),
  share_message: z.string().min(1),
  can_download: z.boolean(),
})

/** Ya ordenados por el sistema de Seeker (FR-008). */
export const affiliateLinksSchema = z.array(affiliateLinkSchema)

/** Avisos en tiempo real de la historia de un link (contracts/api.md, "Historia en segundo plano"). */
export const storyNotificationSchema = z.object({
  tipo: z.enum(['portal_story.completed', 'portal_story.failed']),
  datos: z.object({ id_afiliado: z.int(), id_link: z.int() }),
})

/**
 * @typedef {'active' | 'expiring' | 'expired' | 'paused' | 'cancelled'} LinkStatus `expiring`: vence en 7
 * días o menos. `expired`: venció o su evento ya terminó. `cancelled`: se canceló su evento.
 */

/**
 * @typedef {object} AffiliateLink
 * @property {number} id
 * @property {boolean} is_main Link principal, el mismo de Mi panel. Como mucho uno en la lista.
 * @property {{
 *   type: 'affiliate' | 'venue' | 'event',
 *   venue: { id: number, name: string } | null,
 *   event: { id: number, name: string, date: string | null } | null,
 * }} destination `affiliate` lleva a la página del afiliado, sin venue ni evento.
 * @property {string} url
 * @property {{ type: 'percentage' | 'fixed', value: number } | null} discount Del cliente, no la comisión.
 * `null` si no tiene o si el link no se puede compartir.
 * @property {string | null} expires_at `null` si no vence.
 * @property {LinkStatus} status
 * @property {boolean} generates_commission "Genera comisión" o "Solo seguimiento".
 * @property {{ clicks: number, registrations: number, sales: number }} metrics Totales desde que se creó
 * el link; clicks sin bots.
 * @property {string} share_message Mensaje listo, con el link al final.
 * @property {boolean} can_download Si se puede compartir y descargar; `false` también con el afiliado en pausa.
 */

/** @typedef {'qr-png' | 'qr-svg' | 'story'} LinkFile */
