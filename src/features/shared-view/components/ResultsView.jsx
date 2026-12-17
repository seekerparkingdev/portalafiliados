import { formatPeriod, formatUpdatedAt, getCountryName } from '@/utils/results-format'
import { useNow } from '../hooks/useNow'
import { ResultsBreakdown } from './ResultsBreakdown'
import { ResultsKpis } from './ResultsKpis'

/**
 * Resultados del afiliado en el período del link.
 * @param {{
 *   results: import('../schemas/shared-view.schema').SharedResults,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function ResultsView({ results, headingRef }) {
  const now = useNow()
  const { affiliateName, country, currency, period, updatedAt, totals, breakdown } = results

  return (
    <div className="flex flex-col gap-5.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-13 leading-tight font-semibold text-ink-muted">
            Afiliado Seeker · {getCountryName(country)}
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-28 leading-tight font-bold tracking-tight wrap-anywhere outline-none"
          >
            Resultados de {affiliateName}
          </h1>
        </div>
        <p className="shrink-0 text-13 leading-tight text-ink-muted">
          {formatPeriod(period, country)} · {formatUpdatedAt(updatedAt, now)}
        </p>
      </div>
      <ResultsKpis totals={totals} country={country} currency={currency} />
      <ResultsBreakdown rows={breakdown} country={country} />
      <p className="text-center text-xs text-ink-muted">
        Esta vista fue compartida por Seeker. No muestra datos personales de clientes.
      </p>
    </div>
  )
}
