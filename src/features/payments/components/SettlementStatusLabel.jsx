import { STATUS_LABELS } from '../utils/settlement-format'

/** Colores de estado que ya usan Eventos y Ventas. */
const COLORS = {
  awaiting_invoice: 'bg-warning-bg text-warning',
  in_review: 'bg-track text-ink-label',
  rejected: 'bg-danger-bg text-danger',
  ready: 'bg-brand-soft text-brand',
  paid: 'bg-success-bg text-success',
  accumulated: 'bg-track text-ink-muted',
}

const SIZES = {
  card: 'px-2.5 py-1 text-13',
  history: 'px-2 py-0.5 text-xs',
}

/**
 * Estado de la liquidación como texto, no solo por color (A1, FR-005).
 * @param {{ status: import('../schemas/settlements.schema').SettlementStatus, variant: 'card' | 'history' }} props
 */
export function SettlementStatusLabel({ status, variant }) {
  return (
    <span
      className={`inline-block rounded-xl font-semibold whitespace-nowrap ${COLORS[status]} ${SIZES[variant]}`}
    >
      {STATUS_LABELS[status][variant]}
    </span>
  )
}
