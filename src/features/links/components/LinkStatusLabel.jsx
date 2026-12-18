import { formatDay } from '@/utils/results-format'

/**
 * Vencimiento o estado del link (FR-005, FR-006, A1). El estado lo decide el sistema de Seeker.
 * @param {{
 *   status: import('../schemas/links.schema').LinkStatus,
 *   expiresAt?: string,
 *   country: 'mx' | 'ar',
 * }} props
 */
export function LinkStatusLabel({ status, expiresAt, country }) {
  if (status === 'expired' || status === 'paused') {
    return (
      <span className="rounded-full bg-danger-bg px-2 py-0.5 text-xs font-semibold text-danger">
        {status === 'expired' ? 'Vencido' : 'Pausado'}
      </span>
    )
  }
  if (!expiresAt) return <span className="text-xs font-medium text-ink-muted">Sin vencimiento</span>
  if (status === 'expiring') {
    return (
      <span className="rounded-full bg-warning-bg px-2 py-0.5 text-xs font-semibold text-warning">
        Vence pronto · {formatDay(expiresAt, country)}
      </span>
    )
  }
  return <span className="text-xs font-medium text-ink-muted">Vence {formatDay(expiresAt, country)}</span>
}
