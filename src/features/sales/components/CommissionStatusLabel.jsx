const LABELS = {
  pending: { text: 'Por confirmar', className: 'bg-warning-bg text-warning' },
  confirmed: { text: 'Confirmada', className: 'bg-success-bg text-success' },
  cancelled: { text: 'Anulada', className: 'bg-danger-bg text-danger' },
}

/**
 * Estado de la comisión como texto, no solo por color (FR-011).
 * @param {{ status: 'pending' | 'confirmed' | 'cancelled' }} props
 */
export function CommissionStatusLabel({ status }) {
  const { text, className } = LABELS[status]
  return (
    <span className={`inline-block rounded-xl px-2 py-0.5 text-xs font-semibold whitespace-nowrap md:max-lg:whitespace-normal ${className}`}>
      {text}
    </span>
  )
}
