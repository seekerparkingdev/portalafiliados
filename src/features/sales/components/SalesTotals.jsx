import { ShortMoney } from '@/components/ShortMoney'
import { formatCount } from '@/utils/results-format'

/**
 * Totales de todas las reservas de los filtros, no solo de la página (FR-018). Valor y comisión aparecen
 * solo si llegan (FR-010). Tres columnas desde 768 px y una debajo.
 * @param {{
 *   totals: import('../schemas/sales.schema').SalesTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 * }} props
 */
export function SalesTotals({ totals, country, currency }) {
  const money = (amount) => <ShortMoney amount={amount} country={country} currency={currency} />
  const reservationNotes = [
    totals.linkReservations !== undefined && `${formatCount(totals.linkReservations, country)} vía tus links`,
    totals.cancelledReservations > 0 &&
      `${formatCount(totals.cancelledReservations, country)} ${
        totals.cancelledReservations === 1 ? 'anulada no se cuenta' : 'anuladas no se cuentan'
      }`,
  ].filter(Boolean)

  const cards = [
    { label: 'Reservas', value: formatCount(totals.reservations, country), notes: reservationNotes },
    totals.value !== undefined && { label: 'Valor de las reservas', value: money(totals.value), notes: [] },
    totals.commission !== undefined && {
      label: 'Tu comisión',
      value: money(totals.commission),
      notes: totals.pendingCommission > 0 ? [<>{money(totals.pendingCommission)} por confirmar</>] : [],
      isCommission: true,
    },
  ].filter(Boolean)
  const columns = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3' }[cards.length]

  return (
    <dl className={`grid grid-cols-1 gap-3.5 ${columns}`}>
      {cards.map(({ label, value, notes, isCommission }) => (
        <div
          key={label}
          className={`min-w-0 rounded-card border px-4 py-3.5 md:px-5 md:py-4.5 ${
            isCommission ? 'border-warning-line bg-warning-bg text-warning' : 'border-line bg-white'
          }`}
        >
          <dt className={`text-13 leading-tight font-semibold ${isCommission ? '' : 'text-ink-muted'}`}>{label}</dt>
          <dd className="text-22 leading-normal font-bold tracking-tight wrap-anywhere lg:text-2xl">{value}</dd>
          {notes.map((note, index) => (
            <dd key={index} className={`text-xs leading-tight font-medium ${isCommission ? '' : 'text-ink-muted'}`}>
              {note}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  )
}
