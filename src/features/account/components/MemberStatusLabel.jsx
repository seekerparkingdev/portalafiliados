import { MEMBER_STATUS_LABELS } from '../utils/account-format'

/** Colores de estado que ya usan Eventos, Ventas y Pagos (A10). */
const COLORS = {
  active: 'bg-success-bg text-success',
  invitation_pending: 'bg-warning-bg text-warning',
  invitation_expired: 'bg-danger-bg text-danger',
  deactivated: 'bg-track text-ink-muted',
}

/**
 * Estado de una persona del equipo, con texto y color (FR-013).
 * @param {{ status: import('../schemas/account.schema').MemberStatus }} props
 */
export function MemberStatusLabel({ status }) {
  return (
    <span className={`inline-block rounded-xl px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${COLORS[status]}`}>
      {MEMBER_STATUS_LABELS[status]}
    </span>
  )
}
