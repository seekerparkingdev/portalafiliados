import { env } from '@/config/env'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import {
  argentinaPayoutFieldsSchema,
  cuitSchema,
  payoutFieldsSchema,
  rfcSchema,
} from '@/utils/payout-data.schema'

/**
 * Lo que cambia entre países en los datos para cobrar: pasos 2 y 3 de la activación (spec 001) y
 * "Completar datos para cobrar" de Pagos (spec 007). Los nombres de los campos son los del backend.
 * @typedef {Object} PayoutCountry
 * @property {import('zod').ZodObject} schema Régimen o condición, cuenta y constancia (`tax_condition`, `bank_account`, `tax_certificate`).
 * @property {import('zod').ZodType} taxIdSchema RFC o CUIT: solo lo pide Pagos (spec 007).
 * @property {string} legalNamePlaceholder
 * @property {{ label: string } & import('react').ComponentProps<'input'>} taxId
 * @property {{ label: string, options: { value: string, label: string }[], message: string }} taxCondition
 * @property {{ label: string, shortLabel: string, placeholder: string, invalidMessage: string }} bankAccount
 * @property {string} certificateLabel Etiqueta del campo.
 * @property {string} certificateName Nombre de la constancia ya cargada (A5).
 * @property {string} certificateSummaryLabel Etiqueta en el resumen de "Listo".
 * @property {string} [note] Nota al final del paso 2.
 * @property {(taxId: string) => string} maskTaxId RFC `OCE••••••••3` o CUIT `30-••••••••-7` (FR-017, FR-038).
 * @property {boolean} summaryShowsTaxCondition El resumen de México no muestra el régimen (FR-017).
 * @property {string} summaryLabelClass Ancho de la columna de etiquetas del resumen.
 * @property {string} reviewNotice
 * @property {string} doneActionClass Separación del botón final, que el diseño deja a la misma altura en los dos países.
 */

/** @type {Record<'mx' | 'ar', PayoutCountry>} */
const PAYOUT_COUNTRIES = {
  mx: {
    schema: payoutFieldsSchema,
    taxIdSchema: rfcSchema,
    legalNamePlaceholder: 'Como figura en tu constancia fiscal',
    taxId: { label: 'RFC', placeholder: '12 o 13 caracteres', autoCapitalize: 'characters' },
    taxCondition: {
      label: 'Régimen fiscal',
      options: TAX_REGIMES.map(({ code, name }) => ({ value: code, label: `${code} - ${name}` })),
      message: 'Elegí un régimen fiscal',
    },
    bankAccount: {
      label: 'CLABE interbancaria',
      shortLabel: 'CLABE',
      placeholder: '18 dígitos',
      invalidMessage: 'La CLABE no es válida',
    },
    certificateLabel: 'Constancia de situación fiscal (PDF)',
    certificateName: 'Constancia de situación fiscal',
    certificateSummaryLabel: 'Constancia fiscal',
    maskTaxId: (rfc) => `${rfc.slice(0, 3)}${'•'.repeat(Math.max(0, rfc.length - 4))}${rfc.slice(-1)}`,
    summaryShowsTaxCondition: false,
    summaryLabelClass: 'sm:w-38',
    reviewNotice:
      'Finanzas revisa tu constancia fiscal antes de tu primer pago. Te avisamos por email cuando esté validada.',
    doneActionClass: 'lg:mt-10',
  },
  ar: {
    schema: argentinaPayoutFieldsSchema,
    taxIdSchema: cuitSchema,
    legalNamePlaceholder: 'Como figura en tu constancia de ARCA',
    taxId: { label: 'CUIT', placeholder: '11 dígitos', inputMode: 'numeric' },
    taxCondition: {
      label: 'Condición frente al IVA',
      options: VAT_CONDITIONS.map(({ code, name }) => ({ value: code, label: name })),
      message: 'Elegí tu condición frente al IVA',
    },
    bankAccount: {
      label: 'CBU / CVU',
      shortLabel: 'CBU / CVU',
      placeholder: '22 dígitos',
      invalidMessage: 'El CBU no es válido',
    },
    certificateLabel: 'Constancia de inscripción en ARCA (PDF)',
    certificateName: 'Constancia de inscripción en ARCA',
    certificateSummaryLabel: 'Constancia de ARCA',
    note: 'Condición frente al IVA: Responsable inscripto, Monotributo, Exento o Consumidor final.',
    maskTaxId: (cuit) => {
      const digits = cuit.replace(/\D/g, '')
      return `${digits.slice(0, 2)}-${'•'.repeat(8)}-${digits.slice(-1)}`
    },
    summaryShowsTaxCondition: true,
    summaryLabelClass: 'sm:w-38.5',
    reviewNotice:
      'Finanzas revisa tu constancia de ARCA antes de tu primer pago. Te avisamos por email cuando esté validada.',
    doneActionClass: 'lg:mt-1.5',
  },
}

/** Configuración del país de esta publicación. */
export const payoutCountry = PAYOUT_COUNTRIES[env.country]

/** Valores iniciales de los datos que carga el afiliado. */
export const PAYOUT_DATA_DEFAULTS = { tax_condition: '', bank_account: '', tax_certificate: null }
