const LABELS = {
  upcoming: { text: 'Próximo', className: 'bg-brand-soft text-brand' },
  ongoing: { text: 'En curso', className: 'bg-warning-bg text-warning' },
  // El diseño no lo muestra: mismo estilo, en gris (A5).
  finished: { text: 'Finalizado', className: 'bg-track text-ink-muted' },
}

/**
 * Estado del evento como texto, no solo por color (FR-005, FR-019).
 * @param {{ status: import('../schemas/events.schema').EventStatus }} props
 */
export function EventStatusLabel({ status }) {
  const { text, className } = LABELS[status]
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${className}`}>
      {text}
    </span>
  )
}
