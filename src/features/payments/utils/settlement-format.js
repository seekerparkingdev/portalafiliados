import { formatDateRange, formatDay, formatMoney, formatMonthAndYear } from '@/utils/results-format'

/**
 * Etiqueta de cada estado: en la tarjeta y en el historial (plan A1). "Falta tu factura", "Falta
 * factura" y "Pagado" son del diseño.
 * @type {Record<import('../schemas/settlements.schema').SettlementStatus, { card: string, history: string }>}
 */
export const STATUS_LABELS = {
  awaiting_invoice: { card: 'Falta tu factura', history: 'Falta factura' },
  in_review: { card: 'En revisión', history: 'En revisión' },
  rejected: { card: 'Factura rechazada', history: 'Rechazada' },
  ready: { card: 'Lista para pagar', history: 'Lista para pagar' },
  paid: { card: 'Pagado', history: 'Pagado' },
  accumulated: { card: 'Acumulada', history: 'Acumulada' },
}

/** Medio de pago (plan A5). */
export const PAYMENT_METHOD_LABELS = { transfer: 'Transferencia' }

/**
 * "Octubre 2026", "1–15 oct 2026" o el nombre del evento (FR-019).
 * @param {import('../schemas/settlements.schema').Period} period
 * @param {'mx' | 'ar'} country
 */
export function formatPeriod(period, country) {
  if (period.type === 'month') return formatMonthAndYear(`${period.month}-01`, country)
  if (period.type === 'event') return period.eventName
  const { from, to } = period
  // Una quincena siempre cae en un mes: "1–15 oct 2026", como la spec.
  if (from.slice(0, 7) === to.slice(0, 7)) {
    return `${Number(from.slice(8))}–${formatDay(to, country)} ${to.slice(0, 4)}`
  }
  return formatDateRange({ from, to }, country)
}

/**
 * Fecha sin hora: "20 oct 2026" (diseño, columna "Fecha de pago").
 * @param {string} date AAAA-MM-DD
 * @param {'mx' | 'ar'} country
 */
export const formatDate = (date, country) => `${formatDay(date, country)} ${date.slice(0, 4)}`

/**
 * Montos de Pagos (research D15): en la tarjeta y los datos para facturar, con 2 decimales; en el
 * historial y "Cobrado en", como el diseño ("$20,855").
 * @param {number} amount
 * @param {{ country: 'mx' | 'ar', currency: string }} money
 * @param {'detail' | 'history'} [style]
 */
export const formatPaymentAmount = (amount, money, style = 'detail') =>
  formatMoney(amount, { ...money, cents: style === 'detail' ? 'always' : undefined })

const RECEIPT_EXTENSIONS = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' }

/**
 * `comprobante-<afiliado>-<período>.<pdf|jpg|png>` (plan A21).
 * @param {{ affiliateId: number, period: import('../schemas/settlements.schema').Period, type: string }} input
 */
export function getReceiptFileName({ affiliateId, period, type }) {
  const periodPart =
    period.type === 'month'
      ? period.month
      : period.type === 'fortnight'
        ? `${period.from}-${period.to}`
        : period.eventName
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
  return `comprobante-${affiliateId}-${periodPart}.${RECEIPT_EXTENSIONS[type] ?? 'pdf'}`
}

/**
 * Título de la tarjeta: "Liquidación de octubre 2026", "Liquidación del 1–15 oct 2026" o
 * "Liquidación de <evento>" (diseño, FR-004).
 * @param {import('../schemas/settlements.schema').Period} period
 * @param {'mx' | 'ar'} country
 */
export function formatCardTitle(period, country) {
  const text = formatPeriod(period, country)
  if (period.type === 'month') return `Liquidación de ${text.toLowerCase()}`
  return period.type === 'fortnight' ? `Liquidación del ${text}` : `Liquidación de ${text}`
}

/**
 * Monto de la tarjeta con el código de moneda: "$20,855.00 MXN" (diseño, D15).
 * @param {number} amount
 * @param {{ country: 'mx' | 'ar', currency: string }} money
 */
export const formatCardAmount = (amount, money) =>
  `${formatPaymentAmount(amount, money)} ${money.currency}`
