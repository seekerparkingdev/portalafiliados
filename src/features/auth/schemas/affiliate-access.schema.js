import { z } from 'zod'
import { roleSchema, sessionUserSchema } from './auth.schema'

// Respuesta de `GET portal-afiliados/{id_afiliado}/me`. Zod descarta los campos que no están aquí.
export const affiliateAccessSchema = z.object({
  user: sessionUserSchema,
  affiliate: z.object({
    id: z.number().int(),
    name: z.string().min(1),
    code: z.string().nullable(),
    shares_links: z.boolean(),
    paused: z.boolean(),
    currency: z.enum(['MXN', 'ARS']),
  }),
  role: roleSchema,
  sections: z.object({
    links: z.boolean(),
    events: z.boolean(),
    payments: z.boolean(),
    reservation_detail: z.boolean(),
  }),
  commission_mode: z.enum(['amount', 'amount_and_value', 'none']),
  with_service_charge: z.boolean(),
  with_extras: z.boolean(),
  can_choose_origin: z.boolean(),
  sees_billing_data: z.boolean(),
  affiliates_count: z.number().int(),
})

/**
 * Configuración del afiliado elegido, con los nombres del backend. La define Seeker.
 * @typedef {Object} AffiliateAccess
 * @property {import('./auth.schema').SessionUser} user
 * @property {{ id: number, name: string, code: string | null, shares_links: boolean, paused: boolean, currency: 'MXN' | 'ARS' }} affiliate
 * @property {import('./auth.schema').Role} role
 * @property {{ links: boolean, events: boolean, payments: boolean, reservation_detail: boolean }} sections
 *   `events`: "Resumen de eventos" (spec 005). `reservation_detail`: «Detalle por reserva», habilita Ventas (spec 006).
 * @property {'amount' | 'amount_and_value' | 'none'} commission_mode Qué montos ve.
 * @property {boolean} with_service_charge El valor de ventas que ve incluye service charge.
 * @property {boolean} with_extras El valor de ventas que ve incluye extras, con los seguros.
 * @property {boolean} can_choose_origin Si puede elegir entre todas las ventas y las de sus links.
 * @property {boolean} sees_billing_data
 * @property {number} affiliates_count
 * @property {'mx' | 'ar'} country No lo manda el backend: es el país de la publicación (`VITE_COUNTRY`, D28).
 */
