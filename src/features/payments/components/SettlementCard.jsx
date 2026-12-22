import { formatCount, formatDay } from '@/utils/results-format'
import {
  formatCardAmount,
  formatCardTitle,
  formatDate,
  PAYMENT_METHOD_LABELS,
} from '../utils/settlement-format'
import { SettlementStatusLabel } from './SettlementStatusLabel'
import { SettlementSteps } from './SettlementSteps'

const WAITING_INVOICE = new Set(['awaiting_invoice', 'rejected', 'in_review'])

/**
 * Lo que dice la tarjeta debajo de la barra, según el estado (plan, "La tarjeta según el estado").
 * @param {{
 *   settlement: import('../schemas/settlements.schema').Settlement,
 *   money: { country: 'mx' | 'ar', currency: string },
 *   receiptAction?: import('react').ReactNode,
 * }} props
 */
function StatusDetail({ settlement, money, receiptAction }) {
  const { status, invoice, rejectionReason, payment, minimumAmount, requiresInvoice } = settlement

  if (status === 'in_review' && invoice) {
    // A2
    return (
      <p className="text-sm wrap-anywhere text-ink-label">
        Recibimos tu factura <span className="font-semibold text-ink">{invoice.name}</span>. Finanzas la está
        revisando.
      </p>
    )
  }
  if (status === 'rejected') {
    // A3
    return (
      <div role="note" className="rounded-button border border-danger-line bg-danger-bg px-4 py-3 text-sm text-danger">
        <p className="font-semibold">Finanzas rechazó tu factura</p>
        <p className="wrap-anywhere">{rejectionReason}</p>
        <p>Subí una nueva factura.</p>
      </div>
    )
  }
  if (status === 'ready') {
    // A4
    return (
      <p className="text-sm text-ink-label">
        {requiresInvoice
          ? 'Tu factura fue aprobada. El pago sale dentro de los 10 días hábiles siguientes.'
          : 'Tu liquidación está lista. El pago sale dentro de los 10 días hábiles siguientes.'}
      </p>
    )
  }
  if (status === 'paid' && payment) {
    // A5
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm wrap-anywhere text-ink-label">
          Pagado el {formatDate(payment.paidAt, money.country)} · {PAYMENT_METHOD_LABELS[payment.method]} · Ref.{' '}
          {payment.reference}
        </p>
        {payment.hasReceipt && receiptAction}
      </div>
    )
  }
  if (status === 'accumulated' && minimumAmount !== null) {
    // A6
    return (
      <p className="text-sm text-ink-label">
        No llegó al mínimo de pago ({formatCardAmount(minimumAmount, money)}). Se suma a tu próxima liquidación.
      </p>
    )
  }
  return null
}

/**
 * La liquidación de arriba: la abierta más antigua, la más reciente o la elegida en el historial
 * (FR-004 a FR-012). `children` es la zona para subir la factura (US2).
 * @param {{
 *   settlement: import('../schemas/settlements.schema').Settlement,
 *   money: { country: 'mx' | 'ar', currency: string },
 *   otherOpenCount: number,
 *   receiptAction?: import('react').ReactNode,
 *   isUpdating?: boolean,
 *   children?: import('react').ReactNode,
 * }} props
 */
export function SettlementCard({
  settlement,
  money,
  otherOpenCount,
  receiptAction,
  isUpdating = false,
  children,
}) {
  const { period, amount, salesCount, closedAt, status, requiresInvoice } = settlement
  const showsNote = requiresInvoice && WAITING_INVOICE.has(status)

  return (
    <section
      aria-labelledby="settlement-title"
      aria-busy={isUpdating || undefined}
      className={`flex min-w-0 flex-col gap-5 rounded-card border border-line bg-white p-5 md:p-6 ${isUpdating ? 'opacity-60' : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="settlement-title" className="text-sm font-medium wrap-anywhere text-ink-label">
            {formatCardTitle(period, money.country)}
          </h2>
          <p
            className={`text-28 leading-tight font-bold tracking-tight wrap-anywhere md:text-36 ${settlement.isOpen ? 'text-warning' : 'text-ink'}`}
          >
            {formatCardAmount(amount, money)}
          </p>
          <p className="text-13 text-ink-muted">
            {formatCount(salesCount, money.country)} ventas confirmadas · cierre {formatDay(closedAt, money.country)}
          </p>
        </div>
        <SettlementStatusLabel status={status} variant="card" />
      </div>

      <SettlementSteps status={status} requiresInvoice={requiresInvoice} />
      <StatusDetail settlement={settlement} money={money} receiptAction={receiptAction} />
      {children}

      {showsNote && (
        <p className="text-13 text-ink-muted">
          Te avisamos por email cuando Finanzas la apruebe. El pago sale dentro de los 10 días hábiles siguientes.
        </p>
      )}

      {otherOpenCount > 0 && (
        // A7
        <p role="note" className="rounded-button border border-dropzone-line bg-dropzone px-4 py-3 text-sm text-brand">
          Tenés {otherOpenCount} {otherOpenCount === 1 ? 'liquidación' : 'liquidaciones'} más{' '}
          {requiresInvoice ? 'por facturar' : 'por cobrar'}. {otherOpenCount === 1 ? 'Elegila' : 'Elegilas'} en
          el historial.
        </p>
      )}
    </section>
  )
}
