import { z } from "zod";

export const sharedViewSchema = z.object({
  affiliateName: z.string().min(1),
  requiresPin: z.boolean(),
});

// Texto y no número, para conservar los ceros iniciales. Las casillas vacías llegan como espacios.
export const pinFormSchema = z.object({
  pin: z
    .string()
    .transform((pin) => pin.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/)),
});

/** Permiso para ver los resultados; lo entrega la validación del PIN. */
export const sharedAccessSchema = z.object({
  accessToken: z.string().min(1),
  expiresAt: z.iso.datetime({ offset: true }),
});

const countSchema = z.int().min(0);
const amountSchema = z.number().min(0);

const periodSchema = z
  .object({
    type: z.enum(["current_month", "last_30_days", "fixed_range"]),
    from: z.iso.date(),
    to: z.iso.date(),
  })
  .refine(({ from, to }) => from <= to, {
    path: ["to"],
    error: "El período termina antes de empezar",
  });

// Zod descarta los campos que no están aquí: nada de más llega a la pantalla (FR-019).
export const sharedResultsSchema = z.object({
  affiliateName: z.string().min(1),
  country: z.enum(["mx", "ar"]),
  currency: z.enum(["MXN", "ARS"]),
  period: periodSchema,
  updatedAt: z.iso.datetime({ offset: true }),
  totals: z.object({
    clicks: countSchema,
    registeredPeople: countSchema,
    reservations: countSchema,
    // Ausentes cuando el link no permite verlos.
    generatedValue: amountSchema.optional(),
    commission: z
      .object({ confirmed: amountSchema, pending: amountSchema })
      .optional(),
  }),
  breakdown: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      detail: z.string(),
      reservations: z.int().min(1),
    }),
  ),
});

/**
 * @typedef {Object} SharedView
 * @property {string} affiliateName
 * @property {boolean} requiresPin
 */

/** @typedef {{ pin: string }} PinForm */

/**
 * @typedef {Object} SharedAccess
 * @property {string} accessToken
 * @property {string} expiresAt
 */

/**
 * @typedef {Object} Period
 * @property {'current_month' | 'last_30_days' | 'fixed_range'} type
 * @property {string} from Fecha AAAA-MM-DD.
 * @property {string} to Fecha AAAA-MM-DD.
 */

/**
 * @typedef {Object} ResultsTotals
 * @property {number} clicks
 * @property {number} registeredPeople
 * @property {number} reservations
 * @property {number} [generatedValue]
 * @property {{ confirmed: number, pending: number }} [commission]
 */

/**
 * @typedef {Object} BreakdownRow
 * @property {string} id
 * @property {string} name
 * @property {string} detail
 * @property {number} reservations
 */

/**
 * @typedef {Object} SharedResults
 * @property {string} affiliateName
 * @property {'mx' | 'ar'} country
 * @property {'MXN' | 'ARS'} currency
 * @property {Period} period
 * @property {string} updatedAt
 * @property {ResultsTotals} totals
 * @property {BreakdownRow[]} breakdown
 */
