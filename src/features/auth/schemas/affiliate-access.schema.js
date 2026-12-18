import { z } from 'zod'

// Zod descarta los campos que no están aquí.
export const affiliateAccessSchema = z.object({
  affiliateId: z.string().min(1),
  affiliateName: z.string().min(1),
  country: z.enum(['mx', 'ar']),
  currency: z.enum(['MXN', 'ARS']),
  sharesLinks: z.boolean(),
  isPaused: z.boolean(),
  sections: z.object({
    links: z.boolean(),
    payments: z.boolean(),
    events: z.boolean(),
    sales: z.boolean(),
  }),
  commissionMode: z.enum(['amount', 'amount_and_value', 'none']),
  canChooseOrigin: z.boolean(),
})

/**
 * Configuración del afiliado elegido. La define Seeker.
 * @typedef {Object} AffiliateAccess
 * @property {string} affiliateId
 * @property {string} affiliateName
 * @property {'mx' | 'ar'} country Formato de cifras y zona horaria.
 * @property {'MXN' | 'ARS'} currency
 * @property {boolean} sharesLinks
 * @property {boolean} isPaused
 * @property {{ links: boolean, payments: boolean, events: boolean, sales: boolean }} sections `events`: si
 *   Seeker habilitó "Resumen de eventos" (spec 005). `sales`: si Seeker activó «Detalle por reserva»:
 *   habilita Ventas (spec 006).
 * @property {'amount' | 'amount_and_value' | 'none'} commissionMode Qué montos ve.
 * @property {boolean} canChooseOrigin Si puede elegir entre todas las ventas y las de sus links.
 */
