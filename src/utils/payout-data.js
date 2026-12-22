import { payoutCountry } from '@/config/payout-country'
import { PAYOUT_FIELD_KEYS } from '@/utils/payout-data.schema'

/** Texto del portal para cada campo que el backend puede rechazar (422); su texto no se muestra. */
export const PAYOUT_FIELD_MESSAGES = {
  tax_condition: payoutCountry.taxCondition.message,
  bank_account: payoutCountry.bankAccount.invalidMessage,
  tax_certificate: 'Subí tu constancia en PDF',
}

/**
 * Los datos para cobrar que todavía no están cargados, en el orden del formulario.
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} data
 */
export const getMissingPayoutFields = (data) => PAYOUT_FIELD_KEYS.filter((key) => data[key] == null)

/**
 * Lo ya cargado, como texto para los campos deshabilitados (spec 001 A5).
 * @param {import('@/utils/payout-data.schema').PayoutDataResponse} data
 */
export function getLoadedPayoutValues(data) {
  const conditionName = data.tax_conditions.find(({ id }) => id === data.tax_condition)?.name
  return {
    tax_condition: data.tax_condition ? (conditionName ?? data.tax_condition) : undefined,
    bank_account: data.bank_account ?? undefined,
    tax_certificate: data.tax_certificate ? 'cargada' : undefined,
  }
}
