import { formatCount } from '@/utils/results-format'
import { ShortMoney } from '@/components/ShortMoney'

/**
 * Totales para los filtros elegidos (FR-011, FR-012). Valor, comisión y reservas por links aparecen
 * solo si llegan (FR-006, FR-008). 2 columnas debajo de 1024 px y 4 desde ahí, como Mi panel.
 * @param {{
 *   totals: import('../schemas/events.schema').EventsTotals,
 *   includesServiceCharge: boolean,
 *   country: 'mx' | 'ar',
 *   currency: string,
 * }} props
 */
export function EventTotals({ totals, includesServiceCharge, country, currency }) {
  const money = (amount) => <ShortMoney amount={amount} country={country} currency={currency} />
  const cards = [
    {
      label: 'Eventos donde participás',
      value: formatCount(totals.events, country),
      note: `${formatCount(totals.upcoming, country)} ${totals.upcoming === 1 ? 'próximo' : 'próximos'}`,
    },
    {
      label: 'Reservas',
      value: formatCount(totals.reservations, country),
      note:
        totals.linkReservations !== undefined &&
        `${formatCount(totals.linkReservations, country)} vía tus links`,
    },
    totals.value !== undefined && {
      label: 'Valor de las reservas',
      value: money(totals.value),
      note: !includesServiceCharge && 'sin service charge',
    },
    totals.commission !== undefined && {
      label: 'Tu comisión',
      value: money(totals.commission),
      note: totals.pendingCommission > 0 && <>{money(totals.pendingCommission)} por confirmar</>,
      isCommission: true,
    },
  ].filter(Boolean)

  return (
    <dl className={`grid grid-cols-2 gap-3.5 ${cards.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {cards.map(({ label, value, note, isCommission }, index) => (
        <div
          key={label}
          className={`min-w-0 rounded-card border px-4 py-3.5 md:px-5 md:py-4.5 ${
            cards.length % 2 === 1 && index === cards.length - 1 ? 'max-lg:col-span-2' : ''
          } ${isCommission ? 'border-warning-line bg-warning-bg text-warning' : 'border-line bg-white'}`}
        >
          <dt className={`text-13 leading-tight font-semibold ${isCommission ? '' : 'text-ink-muted'}`}>{label}</dt>
          <dd className="text-22 leading-normal font-bold tracking-tight wrap-anywhere lg:text-2xl">{value}</dd>
          {note && (
            <dd className={`text-xs leading-tight font-medium ${isCommission ? '' : 'text-ink-muted'}`}>{note}</dd>
          )}
        </div>
      ))}
    </dl>
  )
}
