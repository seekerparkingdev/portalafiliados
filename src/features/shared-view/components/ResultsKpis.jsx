import { formatCount, formatMoney } from '@/utils/results-format'

const COLUMNS = {
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  // En dos columnas, el quinto ocupa la fila completa.
  5: 'sm:grid-cols-2 sm:max-lg:*:last:col-span-2 lg:grid-cols-5',
}

/**
 * Indicadores del período. El valor generado y la comisión aparecen solo si vienen en los datos.
 * @param {{
 *   totals: import('../schemas/shared-view.schema').ResultsTotals,
 *   country: 'mx' | 'ar',
 *   currency: string,
 * }} props
 */
export function ResultsKpis({ totals, country, currency }) {
  const { clicks, registeredPeople, reservations, generatedValue, commission } = totals
  const toMoney = (amount) => formatMoney(amount, { country, currency })

  const kpis = [
    { label: 'Clicks', value: formatCount(clicks, country) },
    { label: 'Personas registradas', value: formatCount(registeredPeople, country) },
    { label: 'Reservas', value: formatCount(reservations, country) },
  ]
  if (generatedValue !== undefined) {
    kpis.push({ label: 'Valor generado', value: toMoney(generatedValue), isHighlighted: true })
  }
  if (commission) {
    kpis.push({
      label: 'Comisión',
      value: toMoney(commission.confirmed),
      note: commission.pending > 0 ? `+ ${toMoney(commission.pending)} por confirmar` : undefined,
    })
  }
  const valueSize = kpis.length > 4 ? 'text-3xl lg:text-xl lg:leading-9' : 'text-3xl'

  return (
    <dl className={`grid gap-3.5 ${COLUMNS[kpis.length]}`}>
      {kpis.map(({ label, value, note, isHighlighted }) => (
        <div key={label} className="min-w-0 rounded-button border border-line bg-white px-5 py-4.5">
          <dt className="text-13 leading-tight font-semibold text-ink-muted">{label}</dt>
          <dd
            className={`font-bold wrap-anywhere ${valueSize} ${isHighlighted ? 'text-action' : ''}`}
          >
            {value}
          </dd>
          {note && <dd className="text-xs text-ink-muted">{note}</dd>}
        </div>
      ))}
    </dl>
  )
}
