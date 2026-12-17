import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { getPeriodDates } from '@/utils/period'
import { DashboardKpis } from '../components/DashboardKpis'
import { NoSalesYet } from '../components/NoSalesYet'
import { ResultsStatus } from '../components/ResultsStatus'
import { SalesChart } from '../components/SalesChart'
import { useDashboard } from '../hooks/useDashboard'

/** Mi panel (4.2 y 4.6). La configuración del afiliado llega por el contexto de la ruta. */
export default function DashboardPage() {
  const access = useOutletContext()
  const { affiliateId, affiliateName, country, currency, sharesLinks, canChooseOrigin } = access

  const filters = {
    period: 'week',
    ...getPeriodDates('week', country),
    groupBy: 'week',
    origin: canChooseOrigin ? 'all' : undefined,
  }
  const { summary, results } = useDashboard({ affiliateId, initialFilters: filters, filters })

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <h1 className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere md:text-3xl">
        Hola, {affiliateName}
      </h1>

      {summary.isError && (
        <div className="flex flex-1 items-center justify-center">
          <StatusCard
            showLogo={false}
            titleAs="h2"
            title="No pudimos cargar tu panel"
            description="Revisá tu conexión y probá de nuevo."
          >
            <Button onClick={() => summary.retry()} isLoading={summary.isFetching}>
              Reintentar
            </Button>
          </StatusCard>
        </div>
      )}
      {!summary.isError && !summary.data && <Spinner className="flex-1" />}

      {summary.data && results.data && (
        <>
          <ResultsStatus
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            updatedAt={results.data.updatedAt}
            isUpdating={results.isFetching}
            country={country}
          />
          <div
            aria-busy={results.isFetching}
            className={`flex flex-col gap-5.5 transition-opacity ${results.isFetching ? 'opacity-60' : ''}`}
          >
            <DashboardKpis
              indicators={results.data.indicators}
              period={filters.period}
              country={country}
              currency={currency}
            />
            {summary.data.hasSales ? (
              <SalesChart chart={results.data.chart} country={country} />
            ) : (
              <NoSalesYet sharesLinks={sharesLinks} />
            )}
          </div>
        </>
      )}
    </div>
  )
}
