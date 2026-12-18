import { env } from '@/config/env'
import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import {
  argentinaPayoutDataFormSchema,
  payoutDataFormSchema,
} from '@/utils/payout-data.schema'

/**
 * Lo que cambia entre países en los datos para cobrar: pasos 2 y 3 de la activación (spec 001) y
 * "Completar datos para cobrar" de Pagos (spec 007).
 * @typedef {Object} PayoutCountry
 * @property {import('zod').ZodType} schema
 * @property {string} legalNamePlaceholder
 * @property {{ label: string } & import('react').ComponentProps<'input'>} taxId
 * @property {{ name: string, label: string, options: { value: string, label: string }[] }} taxStatus
 * @property {{ name: string, label: string, placeholder: string }} bankAccount
 * @property {string} certificateLabel
 * @property {string} [note] Nota al final del paso 2.
 * @property {(summary: object) => { label: string, value: string }[]} getSummaryRows
 * @property {string} summaryLabelClass Ancho de la columna de etiquetas del resumen.
 * @property {string} reviewNotice
 * @property {string} doneActionClass Separación del botón final, que el diseño deja a la misma altura en los dos países.
 */

/** @type {Record<'mx' | 'ar', PayoutCountry>} */
const PAYOUT_COUNTRIES = {
  mx: {
    schema: payoutDataFormSchema,
    legalNamePlaceholder: 'Como figura en tu constancia fiscal',
    taxId: { label: 'RFC', placeholder: '12 o 13 caracteres', autoCapitalize: 'characters' },
    taxStatus: {
      name: 'taxRegime',
      label: 'Régimen fiscal',
      options: TAX_REGIMES.map(({ code, name }) => ({ value: code, label: `${code} - ${name}` })),
    },
    bankAccount: { name: 'clabe', label: 'CLABE interbancaria', placeholder: '18 dígitos' },
    certificateLabel: 'Constancia de situación fiscal (PDF)',
    /** @param {import('@/utils/payout-data.schema').PayoutDataSummary} summary */
    getSummaryRows: (summary) => [
      { label: 'Razón social', value: summary.legalName },
      { label: 'RFC', value: summary.taxIdMasked },
      { label: 'CLABE interbancaria', value: summary.clabeMasked },
      { label: 'Constancia fiscal', value: summary.taxCertificateName },
    ],
    summaryLabelClass: 'sm:w-38',
    reviewNotice:
      'Finanzas revisa tu constancia fiscal antes de tu primer pago. Te avisamos por email cuando esté validada.',
    doneActionClass: 'lg:mt-10',
  },
  ar: {
    schema: argentinaPayoutDataFormSchema,
    legalNamePlaceholder: 'Como figura en tu constancia de ARCA',
    taxId: { label: 'CUIT', placeholder: '11 dígitos', inputMode: 'numeric' },
    taxStatus: {
      name: 'vatCondition',
      label: 'Condición frente al IVA',
      options: VAT_CONDITIONS.map(({ code, name }) => ({ value: code, label: name })),
    },
    bankAccount: { name: 'cbu', label: 'CBU / CVU', placeholder: '22 dígitos' },
    certificateLabel: 'Constancia de inscripción en ARCA (PDF)',
    note: 'Condición frente al IVA: Responsable inscripto, Monotributo o Exento.',
    /** @param {import('@/utils/payout-data.schema').ArgentinaPayoutDataSummary} summary */
    getSummaryRows: (summary) => [
      { label: 'Razón social', value: summary.legalName },
      { label: 'CUIT', value: summary.taxIdMasked },
      {
        label: 'Condición frente al IVA',
        value: VAT_CONDITIONS.find(({ code }) => code === summary.vatCondition)?.name ?? '',
      },
      { label: 'CBU / CVU', value: summary.cbuMasked },
      { label: 'Constancia de ARCA', value: summary.taxCertificateName },
    ],
    summaryLabelClass: 'sm:w-38.5',
    reviewNotice:
      'Finanzas revisa tu constancia de ARCA antes de tu primer pago. Te avisamos por email cuando esté validada.',
    doneActionClass: 'lg:mt-1.5',
  },
}

/** Configuración del país de esta publicación. */
export const payoutCountry = PAYOUT_COUNTRIES[env.country]

/** Valores iniciales del formulario de datos para cobrar del país de esta publicación. */
export const PAYOUT_DATA_DEFAULTS = {
  legalName: '',
  taxId: '',
  [payoutCountry.taxStatus.name]: '',
  [payoutCountry.bankAccount.name]: '',
  taxCertificate: null,
}
