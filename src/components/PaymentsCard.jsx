import { useId } from 'react'
import { Link } from 'react-router'
import { getToday } from '@/utils/period'
import { formatMoney, formatMonthName } from '@/utils/results-format'

/**
 * "Tus pagos": en Mi panel (spec 003 FR-017, FR-018) y en Pagos (spec 007 FR-034).
 * @param {{
 *   payments: import('@/utils/payments-summary.schema').PaymentsSummary,
 *   country: 'mx' | 'ar',
 *   currency: string,
 *   detailPath?: string,
 *   hidesEmptyCollected?: boolean,
 *   className?: string,
 * }} props `detailPath`: a dónde lleva "Ver detalle de pagos"; sin él, no hay enlace. `hidesEmptyCollected`:
 * sin "Cobrado en <año>" mientras no se informa (spec 007 FR-035); si no, se ve "—".
 */
export function PaymentsCard({
  payments,
  country,
  currency,
  detailPath,
  hidesEmptyCollected = false,
  className = '',
}) {
  const titleId = useId()
  const {
    to_collect: toCollect,
    pending,
    cancelled,
    collected_year: collectedYear,
    collect_month: collectMonth,
    sales_month: salesMonth,
  } = payments
  // El backend no manda el año: es el actual en el país del afiliado.
  const year = getToday(country).slice(0, 4)
  const toMoney = (amount) => formatMoney(amount, { country, currency })

  const rows = [
    { label: 'Por confirmar', value: toMoney(pending) },
    // Llega positivo y se muestra como descuento; el cero, sin signo.
    { label: 'Anulado (reembolsos)', value: cancelled > 0 ? `−${toMoney(cancelled)}` : toMoney(0) },
  ]
  if (collectedYear !== null || !hidesEmptyCollected) {
    rows.push({ label: `Cobrado en ${year}`, value: collectedYear === null ? '—' : toMoney(collectedYear) })
  }

  return (
    <section
      aria-labelledby={titleId}
      className={`flex flex-col gap-4 rounded-card border border-line bg-white p-4 md:p-5 ${className}`}
    >
      <h2 id={titleId} className="text-lg leading-tight font-bold">
        Tus pagos
      </h2>
      <div className="flex flex-col gap-1 rounded-card bg-warning-bg p-3 text-warning">
        <p className="text-13 font-semibold">
          {collectMonth ? `A cobrar en ${formatMonthName(collectMonth, country)}` : 'A cobrar'}
        </p>
        <p className="text-32 leading-tight font-bold wrap-anywhere">{toMoney(toCollect)}</p>
        {collectMonth && salesMonth && (
          <p className="text-xs">
            Comisión de tus ventas confirmadas de {formatMonthName(salesMonth, country)}
          </p>
        )}
      </div>
      <dl className="flex flex-col gap-1.5 text-sm">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="font-bold whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
      {detailPath && (
        <Link
          to={detailPath}
          className="items-center max-md:inline-flex max-md:min-h-11 mt-auto self-start text-sm font-bold text-action underline underline-offset-2 hover:text-action-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
        >
          Ver detalle de pagos
        </Link>
      )}
    </section>
  )
}
