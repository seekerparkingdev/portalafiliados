import { TAX_REGIMES } from '@/config/tax-regimes'
import { VAT_CONDITIONS } from '@/config/vat-conditions'
import { TIME_ZONES } from '@/utils/period'

/**
 * Roles como los nombra la tabla del diseño (nodo 6047:10319). El menú de la cuenta dice "Solo lectura"
 * (spec 001); aquí, "Lectura".
 * @type {Record<import('../schemas/account.schema').Role, string>}
 */
export const ROLE_LABELS = { admin: 'Admin', finance: 'Finanzas', viewer: 'Lectura' }

/** @type {{ value: import('../schemas/account.schema').Role, label: string }[]} */
export const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))

/**
 * Estados del equipo: "Activo" e "Invitación pendiente" son del diseño; los otros dos, de A10.
 * @type {Record<import('../schemas/account.schema').MemberStatus, string>}
 */
export const MEMBER_STATUS_LABELS = {
  active: 'Activo',
  invitation_pending: 'Invitación pendiente',
  invitation_expired: 'Invitación vencida',
  deactivated: 'Desactivado',
}

/**
 * Nombre del régimen fiscal (México) o de la condición frente al IVA (Argentina). Un código que no está
 * en el catálogo se muestra tal cual (data-model.md).
 * @param {string} code
 * @param {'mx' | 'ar'} country
 */
export function getTaxRegimeName(code, country) {
  const catalog = country === 'ar' ? VAT_CONDITIONS : TAX_REGIMES
  return catalog.find((item) => item.code === code)?.name ?? code
}

/**
 * Cuenta enmascarada: "CLABE terminada en 4821" o "CBU / CVU terminado en 4821" (diseño, FR-006).
 * @param {import('../schemas/account.schema').PayoutAccount} account
 */
export const formatMaskedAccount = ({ kind, lastDigits }) =>
  kind === 'cbu' ? `CBU / CVU terminado en ${lastDigits}` : `CLABE terminada en ${lastDigits}`

/**
 * Filas de "Datos de la empresa y cobro" según el país (FR-006, A5). Solo con los datos cargados.
 * @param {import('../schemas/account.schema').Company} company
 * @param {'mx' | 'ar'} country
 * @returns {{ label: string, value: string }[]}
 */
export function getCompanyRows(company, country) {
  const isArgentina = country === 'ar'
  return [
    { label: 'Razón social', value: company.legalName },
    { label: isArgentina ? 'CUIT' : 'RFC', value: company.taxId },
    {
      label: isArgentina ? 'Condición frente al IVA' : 'Régimen fiscal',
      value: getTaxRegimeName(company.taxRegime, country),
    },
    { label: 'Cuenta de cobro', value: formatMaskedAccount(company.account) },
    { label: isArgentina ? 'Constancia de ARCA' : 'Constancia fiscal', value: company.taxCertificateName },
  ]
}

/**
 * Hasta cuándo están en espera los pagos, en la zona horaria del país: "19 dic, 14:00" (A3, FR-025).
 * @param {string} dateTime ISO con zona.
 * @param {'mx' | 'ar'} country
 */
export function formatHoldUntil(dateTime, country) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-MX', {
      timeZone: TIME_ZONES[country],
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(dateTime))
      .map(({ type, value }) => [type, value]),
  )
  return `${parts.day} ${parts.month.replace('.', '')}, ${parts.hour}:${parts.minute}`
}
