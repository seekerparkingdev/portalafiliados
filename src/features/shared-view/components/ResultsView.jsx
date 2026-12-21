import { useNow } from '@/hooks/useNow'
import {
  formatPeriod,
  formatUpdatedAt,
  getCountryFromCurrency,
  getCountryName,
} from '@/utils/results-format'
import { getBreakdownRows } from '../utils/venue-event-rows'
import { ResultsBreakdown } from './ResultsBreakdown'
import { ResultsKpis } from './ResultsKpis'

/**
 * Resultados del afiliado en el período del link.
 * @param {{
 *   results: import('../schemas/shared-view.schema').SharedResults,
 *   receivedAt: number,
 *   headingRef?: import('react').Ref<HTMLHeadingElement>,
 * }} props `receivedAt`: cuándo llegaron las cifras, en milisegundos. El backend las calcula en cada
 * pedido y su `updated_at` no trae zona horaria (D11).
 */
export function ResultsView({ results, receivedAt, headingRef }) {
  const now = useNow()
  const { affiliate, currency, period, kpis, by_venue_event: venueEventRows } = results
  const country = getCountryFromCurrency(currency)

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
            Resultados de {affiliate.name}
          </h1>
        </div>
        <p className="shrink-0 text-13 leading-tight text-ink-muted">
          {formatPeriod(period, country)} · {formatUpdatedAt(receivedAt, now)}
        </p>
      </div>
      <ResultsKpis kpis={kpis} country={country} currency={currency} />
      <ResultsBreakdown rows={getBreakdownRows(venueEventRows, country)} country={country} />
      <p className="text-center text-xs text-ink-muted">
        Esta vista fue compartida por Seeker. No muestra datos personales de clientes.
      </p>
    </div>
  )
}
