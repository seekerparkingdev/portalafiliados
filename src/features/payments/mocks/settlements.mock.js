import { env } from '@/config/env'
import { ApiError } from '@/lib/api-error'
import { parseExact } from '@/mocks/parse-exact'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, addMonths, getMonthStart, getToday } from '@/utils/period'
import {
  HISTORY_PAGE_SIZE,
  OPEN_STATUSES,
  paymentsAttentionSchema,
  settlementSchema,
  settlementsPageSchema,
} from '../schemas/settlements.schema'

// Etapa 2 de la spec 007, sin usar todavía (research D19). Es el único mock del portal: se borra al conectar las
// liquidaciones con el backend. Contrato propuesto en specs/007-affiliate-payments/contracts/api.md.

/**
 * @typedef {Object} SettlementsCase
 * @property {'awaiting_invoice' | 'in_review' | 'rejected' | 'ready' | 'paid' | 'accumulated' | 'none'} [settlement]
 *   Estado de la liquidación de la tarjeta. Sin él: `awaiting_invoice`.
 * @property {'month' | 'fortnight' | 'event'} [settlementFrequency] Sin ella: `month`.
 * @property {boolean} [requiresInvoice] `false`: sin factura obligatoria.
 * @property {boolean} [addsVat] `false`: no factura con IVA.
 * @property {number} [extraOpenSettlements] Liquidaciones abiertas además de la de la tarjeta.
 * @property {'amount' | 'tax_id'} [invoiceMismatch] La factura que suba no coincide.
 * @property {boolean} [longHistory] Historial de varias páginas.
 * @property {boolean} [readOnly] Rol Lectura: solo ve.
 * @property {boolean} [paymentsFail] Falla la carga.
 * @property {boolean} [receiptFails] Falla la descarga del comprobante.
 */

/** Casos de specs/007-affiliate-payments/quickstart.md. @type {Record<string, SettlementsCase>} */
const CASES = {
  'por-facturar': {},
  'factura-en-revision': { settlement: 'in_review' },
  'factura-rechazada': { settlement: 'rejected' },
  'lista-para-pagar': { settlement: 'ready' },
  'pago-nuevo': { settlement: 'paid' },
  acumulada: { settlement: 'accumulated' },
  'sin-liquidaciones': { settlement: 'none' },
  'sin-factura-obligatoria': { settlement: 'ready', requiresInvoice: false },
  'sin-iva': { addsVat: false },
  quincenal: { settlementFrequency: 'fortnight' },
  'por-evento': { settlementFrequency: 'event', extraOpenSettlements: 2 },
  'factura-que-no-coincide': { invoiceMismatch: 'amount' },
  'rfc-que-no-coincide': { invoiceMismatch: 'tax_id' },
  'listas-largas': { longHistory: true },
  lectura: { readOnly: true },
  'sin-conexion': { paymentsFail: true },
  'falla-la-descarga': { settlement: 'paid', receiptFails: true },
}

/** Caso que se muestra, para cualquier afiliado: cambiarlo aquí para probar otro. */
const ACTIVE_CASE = 'por-facturar'

/** Eventos de la liquidación por evento. */
const EVENTS = [
  { id: 'evento-1', name: 'Evento de ejemplo 1' },
  { id: 'evento-2', name: 'Evento de ejemplo 2' },
  { id: 'evento-3', name: 'Evento de ejemplo 3' },
]

/** Los cinco meses del diseño, del más nuevo al más viejo: monto y ventas (nodo 5357:26369). */
const DESIGN_HISTORY = [
  { amount: 20_855, salesCount: 640 },
  { amount: 18_200, salesCount: 588 },
  { amount: 12_940, salesCount: 402 },
  { amount: 16_310, salesCount: 515 },
  { amount: 11_780, salesCount: 377 },
  // Meses anteriores: con los del diseño, "Cobrado en 2026: $118,400" (T009).
  { amount: 12_410, salesCount: 395 },
  { amount: 11_960, salesCount: 381 },
  { amount: 12_300, salesCount: 390 },
  { amount: 11_250, salesCount: 362 },
  { amount: 11_250, salesCount: 358 },
]
/** Liquidaciones de "Listas largas": varias páginas (FR-027). */
const LONG_HISTORY_LENGTH = 40
/** Los montos de Argentina, en pesos argentinos. */
const CURRENCY_FACTOR = { mx: 1, ar: 60 }
/** Mínimo de pago del país (documento funcional): $500 MXN o ARS 50.000. */
const MINIMUM_AMOUNT = { mx: 500, ar: 50_000 }
const ACCUMULATED_AMOUNT = { mx: 380, ar: 31_200 }
/** El pago sale unos días después del cierre. */
const DAYS_TO_PAY = 20

/** Datos de Seeker para facturar, como placeholders del diseño (pendientes en el documento funcional). */
const SEEKER_BILLING = {
  mx: { legalName: '[RAZÓN SOCIAL SEEKER MX]', taxId: '[RFC SEEKER]', cfdiUse: '[USO CFDI]' },
  ar: { legalName: '[RAZÓN SOCIAL SEEKER AR]', taxId: '[CUIT SEEKER]' },
}

const MONTH_ABBREVIATIONS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const REJECTION_REASON =
  'El RFC del receptor no es el de Seeker. Emití la factura a nombre de la razón social de Datos para facturar.'

/**
 * Lo que cambia mientras la pestaña está abierta: facturas subidas y pagos vistos.
 * @type {Map<string, { invoices: Record<string, string>, seenPayment?: boolean }>}
 */
const mockState = new Map()

/** @param {number} affiliateId */
function getState(affiliateId) {
  if (!mockState.has(affiliateId)) mockState.set(affiliateId, { invoices: {} })
  return mockState.get(affiliateId)
}

/**
 * Número entre 0 y 1, siempre igual para el mismo texto.
 * @param {string} text
 */
function getNoise(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return (value >>> 0) / 4294967296
}

/**
 * El afiliado con el caso elegido; además, el permiso y las fallas simuladas.
 * @param {number} affiliateId
 */
function getPaymentsAffiliate(affiliateId) {
  const behavior = CASES[ACTIVE_CASE]
  if (!navigator.onLine || behavior.paymentsFail) {
    throw new ApiError({ code: 'NETWORK_ERROR' })
  }
  // Admin y Finanzas; Lectura solo ve (FR-003).
  return { affiliate: { affiliateId, country: env.country, behavior }, canManage: !behavior.readOnly }
}

/** @param {boolean} canManage */
function assertCanManage(canManage) {
  if (!canManage) throw new ApiError({ code: 'FORBIDDEN_ROLE', status: 403 })
}

/**
 * Período de la liquidación `index` (0: la más reciente), según la frecuencia.
 * @param {SettlementsCase} behavior
 * @param {number} index
 * @param {string} today
 * @returns {{ period: import('../schemas/settlements.schema').Period, closedAt: string, key: string }}
 */
function getPeriod(behavior, index, today) {
  const frequency = behavior.settlementFrequency ?? 'month'

  if (frequency === 'fortnight') {
    // Quincenas cerradas: la última es la anterior a la de hoy.
    const day = Number(today.slice(8))
    const half = (day > 15 ? 1 : 0) - 1 - index
    const monthOffset = Math.floor(half / 2)
    const monthStart = addMonths(getMonthStart(today), monthOffset)
    const isSecondHalf = half - monthOffset * 2 === 1
    const from = isSecondHalf ? addDays(monthStart, 15) : monthStart
    const to = isSecondHalf ? addDays(addMonths(monthStart, 1), -1) : addDays(monthStart, 14)
    return { period: { type: 'fortnight', from, to }, closedAt: to, key: from }
  }

  if (frequency === 'event') {
    const event = EVENTS[index % EVENTS.length]
    const round = Math.floor(index / EVENTS.length)
    const closedAt = addDays(today, -3 - index * 12)
    const eventName = round === 0 ? event.name : `${event.name} (${round + 1})`
    return { period: { type: 'event', eventName }, closedAt, key: `${event.id}-${round}` }
  }

  const monthStart = addMonths(getMonthStart(today), -1 - index)
  return {
    period: { type: 'month', month: monthStart.slice(0, 7) },
    closedAt: addDays(addMonths(monthStart, 1), -1),
    key: monthStart.slice(0, 7),
  }
}

/**
 * Concepto de la factura: "Comisión por intermediación · octubre 2026".
 * @param {import('../schemas/settlements.schema').Period} period
 */
function getConcept(period) {
  if (period.type === 'event') return `Comisión por intermediación · ${period.eventName}`
  if (period.type === 'fortnight') {
    const month = MONTH_ABBREVIATIONS[Number(period.to.slice(5, 7)) - 1]
    return `Comisión por intermediación · ${Number(period.from.slice(8))}–${Number(period.to.slice(8))} ${month} ${period.to.slice(0, 4)}`
  }
  const name = new Intl.DateTimeFormat('es-MX', { month: 'long', timeZone: 'UTC' }).format(
    new Date(`${period.month}-01T00:00:00Z`),
  )
  return `Comisión por intermediación · ${name} ${period.month.slice(0, 4)}`
}

/**
 * Estado de cada liquidación: las primeras `extraOpenSettlements + 1` están abiertas; la más vieja
 * de ellas tiene el estado del caso. Las demás, pagadas.
 * @param {SettlementsCase} behavior
 * @param {number} index
 */
function getBaseStatus(behavior, index) {
  const status = behavior.settlement ?? 'awaiting_invoice'
  const extra = behavior.extraOpenSettlements ?? 0
  if (index < extra) return 'awaiting_invoice'
  if (index === extra) return status
  return 'paid'
}

/**
 * Liquidación completa, con lo que haya hecho la persona en esta pestaña.
 * @param {ReturnType<typeof getPaymentsAffiliate>['affiliate']} affiliate
 * @param {number} index
 * @param {string} today
 */
function buildSettlement({ affiliateId, country, behavior }, index, today) {
  const { period, closedAt, key } = getPeriod(behavior, index, today)
  const id = `${affiliateId}-${key}`
  const requiresInvoice = behavior.requiresInvoice !== false
  const design = DESIGN_HISTORY[index]
  const noise = getNoise(id)
  const baseStatus = getBaseStatus(behavior, index)
  const isAccumulated = baseStatus === 'accumulated'

  const amount = isAccumulated
    ? ACCUMULATED_AMOUNT[country]
    : (design?.amount ?? Math.round(9_000 + noise * 14_000)) * CURRENCY_FACTOR[country]
  const salesCount = isAccumulated ? 12 : (design?.salesCount ?? Math.round(280 + noise * 400))

  const uploadedName = getState(affiliateId).invoices[id]
  let status = baseStatus
  if (uploadedName && ['awaiting_invoice', 'rejected', 'in_review'].includes(baseStatus)) {
    status = 'in_review'
  }
  if (!requiresInvoice && OPEN_STATUSES.includes(status)) status = 'ready'

  // "factura_sep.pdf", como el diseño.
  const invoiceMonth = MONTH_ABBREVIATIONS[Number(closedAt.slice(5, 7)) - 1]
  const defaultInvoiceName = `factura_${invoiceMonth}${period.type === 'month' ? '' : `_${closedAt.slice(8)}`}.pdf`
  let invoice = null
  if (requiresInvoice && status === 'in_review') {
    invoice = {
      name: uploadedName ?? defaultInvoiceName,
      uploadedAt: `${addDays(closedAt, 3)}T10:24:00-06:00`,
      canReplace: true,
    }
  } else if (requiresInvoice && ['ready', 'paid', 'rejected'].includes(status)) {
    invoice = {
      name: defaultInvoiceName,
      uploadedAt: `${addDays(closedAt, 3)}T10:24:00-06:00`,
      canReplace: false,
    }
  }

  // Nunca en el futuro: el pago más reciente pudo salir ayer.
  const yesterday = addDays(today, -1)
  const payDay = addDays(closedAt, DAYS_TO_PAY)
  const paidAt = status === 'paid' ? (payDay > yesterday ? yesterday : payDay) : null
  const needsBilling = requiresInvoice && ['awaiting_invoice', 'rejected', 'in_review'].includes(status)

  return {
    id,
    period,
    salesCount,
    amount,
    status,
    invoiceName: invoice?.name ?? null,
    paidAt,
    hasReceipt: status === 'paid',
    isOpen: OPEN_STATUSES.includes(status),
    closedAt,
    requiresInvoice,
    invoice,
    rejectionReason: status === 'rejected' ? REJECTION_REASON : null,
    payment:
      status === 'paid'
        ? {
            paidAt,
            method: 'transfer',
            reference: `SPEI-${Math.round(100_000 + noise * 899_999)}`,
            hasReceipt: true,
          }
        : null,
    minimumAmount: isAccumulated ? MINIMUM_AMOUNT[country] : null,
    billingData: needsBilling
      ? {
          ...SEEKER_BILLING[country],
          concept: getConcept(period),
          amount,
          addsVat: behavior.addsVat !== false,
        }
      : null,
  }
}

/**
 * Todas las liquidaciones del afiliado, de la más nueva a la más vieja.
 * @param {ReturnType<typeof getPaymentsAffiliate>['affiliate']} affiliate
 */
function buildAll(affiliate) {
  const { behavior, country } = affiliate
  if (behavior.settlement === 'none') return []
  const today = getToday(country)
  const length = behavior.longHistory ? LONG_HISTORY_LENGTH : DESIGN_HISTORY.length
  return Array.from({ length }, (_, index) => buildSettlement(affiliate, index, today))
}

/** @param {ReturnType<typeof buildSettlement>} settlement */
const toRow = ({ id, period, salesCount, amount, status, invoiceName, paidAt, hasReceipt, isOpen }) => ({
  id,
  period,
  salesCount,
  amount,
  status,
  invoiceName,
  paidAt,
  hasReceipt,
  isOpen,
})

/**
 * La abierta más antigua o, sin abiertas, la más reciente (FR-007).
 * @param {ReturnType<typeof buildSettlement>[]} all
 */
function getFeatured(all) {
  const open = all.filter(({ isOpen }) => isOpen)
  return open.at(-1) ?? all[0] ?? null
}

/**
 * Hay un pago nuevo: el caso "Pago nuevo" (y "Falla la descarga") hasta que la persona abre Pagos.
 * @param {ReturnType<typeof getPaymentsAffiliate>['affiliate']} affiliate
 */
const hasUnseenPayment = (affiliate) =>
  affiliate.behavior.settlement === 'paid' && !getState(affiliate.affiliateId).seenPayment

/**
 * @param {number} affiliateId
 * @param {number} page
 */
export async function getSettlements(affiliateId, page) {
  await simulateLatency()
  const { affiliate, canManage } = getPaymentsAffiliate(affiliateId)
  const all = buildAll(affiliate)
  const lastPage = Math.max(1, Math.ceil(all.length / HISTORY_PAGE_SIZE))
  if (!Number.isInteger(page) || page < 1 || page > lastPage) {
    throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })
  }

  const featured = getFeatured(all)
  const year = getToday(affiliate.country).slice(0, 4)
  const collectedThisYear = all
    .filter(({ status, paidAt }) => status === 'paid' && paidAt?.startsWith(year))
    .reduce((total, { amount }) => total + amount, 0)

  return parseExact(settlementsPageSchema, {
    canManage,
    featured,
    otherOpenCount: Math.max(0, all.filter(({ isOpen }) => isOpen).length - 1),
    hasUnseenPayment: hasUnseenPayment(affiliate),
    collectedThisYear,
    year: Number(year),
    items: all.slice((page - 1) * HISTORY_PAGE_SIZE, page * HISTORY_PAGE_SIZE).map(toRow),
    page,
    pageSize: HISTORY_PAGE_SIZE,
    totalRows: all.length,
  })
}

/**
 * @param {number} affiliateId
 * @param {string} settlementId
 */
export async function getSettlement(affiliateId, settlementId) {
  await simulateLatency()
  const { affiliate } = getPaymentsAffiliate(affiliateId)
  const settlement = buildAll(affiliate).find(({ id }) => id === settlementId)
  if (!settlement) throw new ApiError({ code: 'NOT_FOUND', status: 404 })
  return parseExact(settlementSchema, settlement)
}

/**
 * Valida la factura como lo haría el servidor (FR-016) y la deja en revisión. No guarda los archivos.
 * @param {number} affiliateId
 * @param {string} settlementId
 * @param {import('../schemas/settlements.schema').InvoiceForm} form
 */
export async function uploadInvoice(affiliateId, settlementId, form) {
  await simulateLatency()
  const { affiliate, canManage } = getPaymentsAffiliate(affiliateId)
  assertCanManage(canManage)
  const settlement = buildAll(affiliate).find(({ id }) => id === settlementId)
  if (!settlement) throw new ApiError({ code: 'NOT_FOUND', status: 404 })

  const canUpload =
    settlement.requiresInvoice &&
    (['awaiting_invoice', 'rejected'].includes(settlement.status) ||
      (settlement.status === 'in_review' && settlement.invoice?.canReplace))
  if (!canUpload) throw new ApiError({ code: 'INVOICE_LOCKED', status: 409 })

  if (!(form.pdf instanceof File)) throw new ApiError({ code: 'INVOICE_FILE', status: 422 })
  if (affiliate.country === 'mx' && !(form.xml instanceof File)) {
    throw new ApiError({ code: 'INVOICE_XML_MISSING', status: 422 })
  }
  if (affiliate.behavior.invoiceMismatch === 'amount') {
    throw new ApiError({ code: 'INVOICE_AMOUNT', status: 422 })
  }
  if (affiliate.behavior.invoiceMismatch === 'tax_id') {
    throw new ApiError({ code: 'INVOICE_TAX_ID', status: 422 })
  }

  getState(affiliateId).invoices[settlementId] = form.pdf.name
  return parseExact(
    settlementSchema,
    buildAll(affiliate).find(({ id }) => id === settlementId),
  )
}

/**
 * Comprobante de pago simulado: un PDF mínimo.
 * @param {number} affiliateId
 * @param {string} settlementId
 */
export async function getReceipt(affiliateId, settlementId) {
  await simulateLatency()
  const { affiliate } = getPaymentsAffiliate(affiliateId)
  if (affiliate.behavior.receiptFails) throw new ApiError({ code: 'NETWORK_ERROR' })
  const settlement = buildAll(affiliate).find(({ id }) => id === settlementId)
  if (!settlement?.hasReceipt) throw new ApiError({ code: 'NOT_FOUND', status: 404 })
  return new Blob([`%PDF-1.4\n% Comprobante simulado ${settlement.payment.reference}\n%%EOF\n`], {
    type: 'application/pdf',
  })
}

/**
 * Punto de "Pagos": factura por subir, rechazada o pago no visto; nunca para Lectura (FR-033).
 * @param {number} affiliateId
 */
export async function getPaymentsAttention(affiliateId) {
  await simulateLatency()
  const { affiliate, canManage } = getPaymentsAffiliate(affiliateId)
  const needsInvoice = buildAll(affiliate).some(({ status }) =>
    ['awaiting_invoice', 'rejected'].includes(status),
  )
  return parseExact(paymentsAttentionSchema, {
    hasAttention: canManage && (needsInvoice || hasUnseenPayment(affiliate)),
  })
}

/** @param {number} affiliateId */
export async function markPaymentsSeen(affiliateId) {
  await simulateLatency()
  getPaymentsAffiliate(affiliateId)
  getState(affiliateId).seenPayment = true
}
