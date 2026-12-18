import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { getToday } from '@/utils/period'
import { CopyLabel } from '../components/CopyLabel'
import { DashboardFilters } from '../components/DashboardFilters'
import { DashboardHeading } from '../components/DashboardHeading'
import { DashboardKpis } from '../components/DashboardKpis'
import { MainLinkCard } from '../components/MainLinkCard'
import { NoSalesYet } from '../components/NoSalesYet'
import { ResultsStatus } from '../components/ResultsStatus'
import { SalesChart } from '../components/SalesChart'
import { useCopyLink } from '../hooks/useCopyLink'
import { useAffiliateScope } from '../hooks/useAffiliateScope'
import { useDashboard } from '../hooks/useDashboard'
import { getInitialFilters, useDashboardFilters } from '../hooks/useDashboardFilters'

/**
 * Aviso cuando el navegador no deja copiar (A6), con la dirección para copiarla a mano.
 * @param {{ url: string }} props
 */
function CopyFailedAlert({ url }) {
  return (
    <Alert>
      No pudimos copiar el link. Seleccionalo y copialo a mano.{' '}
      <span className="font-semibold select-all">{url}</span>
    </Alert>
  )
}

/** Mi panel (4.2 y 4.6). La configuración del afiliado llega por el contexto de la ruta. */
export default function DashboardPage() {
  const access = useOutletContext()
  const { affiliateId, affiliateName, country, currency, sharesLinks, canChooseOrigin } = access
  const { isPaused, commissionMode } = access

  // Fijos desde que se abre el panel: el resumen (saludo, link y pagos) no depende de los filtros.
  const [initialFilters] = useState(() => getInitialFilters(country, canChooseOrigin))
  const scope = useAffiliateScope(affiliateId)
  const filterState = useDashboardFilters({ country, canChooseOrigin, scope: scope.data })
  const { filters } = filterState
  const { summary, results } = useDashboard({ affiliateId, initialFilters, filters })

  // Un venue o evento que ya no está en el alcance: se vuelve a consultar y el filtro pasa a "todos".
  const isOutOfScope = results.errorCode === 'NOT_FOUND'
  const refetchScope = scope.refetch
  useEffect(() => {
    if (isOutOfScope) refetchScope()
  }, [isOutOfScope, refetchScope])
  const { copiedKey, failure, copy, share } = useCopyLink()
  const mainLink = summary.data?.mainLink

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      {/* En escritorio, la tarjeta del link va junto al saludo, como el diseño. */}
      <div className="flex flex-col gap-5.5 lg:flex-row lg:items-start lg:justify-between lg:gap-5">
        <DashboardHeading
          affiliateName={affiliateName}
          linkSalesThisMonth={summary.data?.linkSalesThisMonth}
          showsCommission={commissionMode !== 'none'}
          isPaused={isPaused}
          country={country}
        />
        {mainLink && (
          <div className="flex flex-col gap-3 lg:w-105 lg:shrink-0">
            <MainLinkCard
              link={mainLink}
              country={country}
              currency={currency}
              isCopyCopied={copiedKey === 'main-copy'}
              isShareCopied={copiedKey === 'main-share'}
              onCopy={() => copy('main-copy', mainLink.url)}
              onShare={() => share('main-share', mainLink.url)}
            />
            {failure?.key.startsWith('main-') && <CopyFailedAlert url={failure.url} />}
          </div>
        )}
      </div>
      {/* Única zona que anuncia la copia a lectores de pantalla (FR-006). */}
      <p role="status" className="sr-only">
        {copiedKey && '¡Copiado!'}
      </p>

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

      {summary.data && (
        <>
          <DashboardFilters
            filters={filters}
            selectedPeriod={filterState.selectedPeriod}
            scope={scope.data}
            canChooseOrigin={canChooseOrigin}
            today={getToday(country)}
            onPeriodChange={filterState.selectPeriod}
            onRangeApply={filterState.applyRange}
            onVenueChange={filterState.selectVenue}
            onEventChange={filterState.selectEvent}
            onOriginChange={filterState.selectOrigin}
            onGroupByChange={filterState.selectGroupBy}
          />
          <ResultsStatus
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            updatedAt={results.data?.updatedAt}
            isUpdating={results.isFetching}
            country={country}
          />
          {/* Si falla un filtro, el error reemplaza solo los resultados (A9, FR-004). */}
          {results.isError && (
            <div className="flex justify-center">
              <StatusCard
                showLogo={false}
                titleAs="h2"
                title="No pudimos actualizar los resultados"
                description="Revisá tu conexión y probá de nuevo."
              >
                <Button onClick={() => results.retry()} isLoading={results.isFetching}>
                  Reintentar
                </Button>
              </StatusCard>
            </div>
          )}
          {!results.isError && !results.data && <Spinner />}
          {results.data && (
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
                <NoSalesYet sharesLinks={sharesLinks}>
                  {mainLink && (
                    <>
                      <Button onClick={() => copy('no-sales', mainLink.url)}>
                        <CopyLabel label="Copiar mi link" isCopied={copiedKey === 'no-sales'} />
                      </Button>
                      {failure?.key === 'no-sales' && <CopyFailedAlert url={failure.url} />}
                    </>
                  )}
                </NoSalesYet>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
