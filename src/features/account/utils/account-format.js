import { payoutCountry } from '@/config/payout-country'
import { getLoadedPayoutValues } from '@/utils/payout-data'
import { parseBackendDateTime } from '@/utils/payout-format'
import { TIME_ZONES } from '@/utils/period'

/**
 * Roles como los nombra la tabla del diseño (nodo 6047:10319). El menú de la cuenta dice "Solo lectura"
 * (spec 001); aquí, "Lectura".
 * @type {Record<import('../schemas/account.schema').Role, string>}
 */
export const ROLE_LABELS = { admin: 'Admin', finance: 'Finanzas', read: 'Lectura' }

/** @type {{ value: import('../schemas/account.schema').Role, label: string }[]} */
export const ROLE_OPTIONS = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))

/**
 * Estados del equipo: "Activo" e "Invitación pendiente" son del diseño; los otros dos, de A10.
 * @type {Record<import('../schemas/account.schema').MemberStatus, string>}
 */
export const MEMBER_STATUS_LABELS = {
  active: 'Activo',
  pending: 'Invitación pendiente',
  expired: 'Invitación vencida',
  disabled: 'Desactivado',
}

/**
 * "Cargada el 21 dic 2026", en la zona horaria del país (A20, FR-025).
 * @param {string | null} uploadedAt
 * @param {'mx' | 'ar'} country
 */
function formatCertificate(uploadedAt, country) {
  if (!uploadedAt) return 'Cargada'
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('es-MX', {
      timeZone: TIME_ZONES[country],
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
      .formatToParts(parseBackendDateTime(uploadedAt))
      .map(({ type, value }) => [type, value]),
  )
  return `Cargada el ${parts.day} ${parts.month.replace('.', '')} ${parts.year}`
}

/**
 * Filas de "Datos de la empresa y cobro" según el país, solo de lo que ya está cargado (FR-006, FR-011). `isEditable`:
 * lo que cambia "Editar datos" (FR-009).
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} data
 * @param {'mx' | 'ar'} country
 * @returns {{ label: string, value: string, isEditable: boolean }[]}
 */
export function getCompanyRows(data, country) {
  const isArgentina = country === 'ar'
  const account = data.bank_account?.slice(-4)
  const rows = [
    // Sin alguno de los dos, los completa Seeker y se avisa (A23).
    ...(data.legal_name && data.tax_id
      ? [
          { label: 'Razón social', value: data.legal_name, isEditable: false },
          { label: payoutCountry.taxId.label, value: data.tax_id, isEditable: false },
        ]
      : []),
    { label: payoutCountry.taxCondition.label, value: getLoadedPayoutValues(data).tax_condition, isEditable: true },
    {
      label: 'Cuenta de cobro',
      value: account && (isArgentina ? `CBU / CVU terminado en ${account}` : `CLABE terminada en ${account}`),
      isEditable: true,
    },
    {
      label: payoutCountry.certificateSummaryLabel,
      value: data.tax_certificate && formatCertificate(data.tax_certificate.uploaded_at, country),
      isEditable: true,
    },
  ]
  return rows.filter(({ value }) => value)
}
