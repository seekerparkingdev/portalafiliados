import { payoutCountry } from '@/config/payout-country'

// Las respuestas usan los esquemas compartidos: `src/utils/payments-summary.schema.js` (montos) y
// `src/utils/payout-data.schema.js` (datos para cobrar). Contrato: specs/007-affiliate-payments/contracts/api.md.

/** "Actualizar datos bancarios": solo la cuenta nueva, con la validación de la activación (FR-022). */
export const bankAccountFormSchema = payoutCountry.schema.pick({ bank_account: true })

/** @typedef {{ bank_account: string }} BankAccountForm CLABE o CBU/CVU, sin espacios ni guiones. */
