import { formatDay } from '@/utils/results-format'

const OFF_LABELS = { expired: 'Vencido', paused: 'Pausado', cancelled: 'Evento cancelado' }

/**
 * Vencimiento o estado del link (FR-005, FR-006, A1). El estado lo decide el sistema de Seeker.
 * @param {{
 *   status: import('../schemas/links.schema').LinkStatus,
 *   expiresAt: string | null,
 *   country: 'mx' | 'ar',
 * }} props `expiresAt`: AAAA-MM-DD HH:mm:ss.
 */
export function LinkStatusLabel({ status, expiresAt, country }) {
  if (OFF_LABELS[status]) {
    return (
      <span className="rounded-full bg-danger-bg px-2 py-0.5 text-xs font-semibold text-danger">
        {OFF_LABELS[status]}
      </span>
    )
  }
  if (!expiresAt) return <span className="text-xs font-medium text-ink-muted">Sin vencimiento</span>
  const day = formatDay(expiresAt.slice(0, 10), country)
  if (status === 'expiring') {
    return (
      <span className="rounded-full bg-warning-bg px-2 py-0.5 text-xs font-semibold text-warning">
        Vence pronto · {day}
      </span>
    )
  }
  return <span className="text-xs font-medium text-ink-muted">Vence {day}</span>
}
