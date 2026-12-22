import { z } from "zod";

// Contrato del backend, con sus nombres: specs/002-shared-results-view/data-model.md

// Códigos del backend (App\Helpers\Codes): los mensajes se eligen por estado y código (D13).
export const NOT_AVAILABLE_CODE = 19005;
export const PIN_REQUIRED_CODE = 19006;

// Texto y no número, para conservar los ceros iniciales. Las casillas vacías llegan como espacios.
export const pinFormSchema = z.object({
  pin: z
    .string()
    .transform((pin) => pin.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/)),
});

/** Fecha y hora del backend, sin zona horaria: no se interpreta (D11). */
const backendDateTimeSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);

const affiliateSchema = z.object({ name: z.string().min(1) });

/** Lo único que se conoce de un link con PIN antes de ingresarlo (401 con codigo 19006). */
export const pinRequiredSchema = z.object({ affiliate: affiliateSchema });

/** Permiso para ver los resultados; lo entrega la validación del PIN. */
// Nulos si el link ya no pide PIN.
export const sharedAccessSchema = z.object({
  access: z.string().min(1).nullable(),
  expires_at: backendDateTimeSchema.nullable(),
});

const countSchema = z.int().min(0);
const amountSchema = z.number().min(0);

const periodSchema = z
  .object({
    type: z.enum(["current_month", "last_30_days", "fixed"]),
    date_from: z.iso.date(),
    date_to: z.iso.date(),
  })
  .refine(({ date_from, date_to }) => date_from <= date_to, {
    path: ["date_to"],
    error: "El período termina antes de empezar",
  });

// Zod descarta los campos que no están aquí (average_ticket y los montos por fila): nada de más
// llega a la pantalla (FR-019).
export const sharedResultsSchema = z.object({
  affiliate: affiliateSchema,
  currency: z.enum(["MXN", "ARS"]),
  period: periodSchema,
  updated_at: backendDateTimeSchema.nullable(),
  kpis: z.object({
    clicks: countSchema,
    registrations: countSchema,
    sales: countSchema,
    // Ausentes cuando el link no permite verlos.
    generated_value: amountSchema.optional(),
    commission: amountSchema.optional(),
  }),
  by_venue_event: z.array(
    z.object({
      venue: z.object({ id: z.int(), name: z.string().nullable() }).nullable(),
      event: z
        .object({
          id: z.int(),
          name: z.string().nullable(),
          // AAAA-MM-DD HH:MM:SS: solo se usa el día.
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}/).nullable(),
        })
        .nullable(),
      other_events: z.boolean(),
      sales: countSchema,
    }),
  ),
});

/** @typedef {{ pin: string }} PinForm */

/** @typedef {{ name: string }} Affiliate */

/** @typedef {{ affiliate: Affiliate }} PinRequired */

/**
 * @typedef {Object} SharedAccess
 * @property {string | null} access Se envía en la cabecera `X-Vista-Acceso`. Nulo si el link ya no pide PIN.
 * @property {string | null} expires_at AAAA-MM-DD HH:MM:SS, sin zona horaria. No se usa (D3).
 */

/**
 * @typedef {Object} Period
 * @property {'current_month' | 'last_30_days' | 'fixed'} type
 * @property {string} date_from Fecha AAAA-MM-DD.
 * @property {string} date_to Fecha AAAA-MM-DD.
 */

/**
 * @typedef {Object} Kpis
 * @property {number} clicks
 * @property {number} registrations Personas registradas.
 * @property {number} sales Reservas.
 * @property {number} [generated_value]
 * @property {number} [commission] Un solo monto (FR-015).
 */

/**
 * @typedef {Object} VenueEventRow
 * @property {{ id: number, name: string | null } | null} venue
 * @property {{ id: number, name: string | null, date: string | null } | null} event
 * @property {boolean} other_events El venue tiene además filas de eventos.
 * @property {number} sales Reservas de la fila.
 */

/**
 * @typedef {Object} SharedResults
 * @property {Affiliate} affiliate
 * @property {'MXN' | 'ARS'} currency
 * @property {Period} period
 * @property {string | null} updated_at AAAA-MM-DD HH:MM:SS, sin zona horaria. No se usa (D11).
 * @property {Kpis} kpis
 * @property {VenueEventRow[]} by_venue_event
 */

/**
 * Respuesta de `getSharedView`: los resultados o el pedido de PIN (D1).
 * @typedef {{ requiresPin: false, results: SharedResults } | { requiresPin: true, affiliate: Affiliate }} SharedViewState
 */
