import { useEffect, useRef } from 'react'
import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Pagination } from '@/components/Pagination'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useNow } from '@/hooks/useNow'
import { getToday } from '@/utils/period'
import { formatUpdatedAt } from '@/utils/results-format'
import { DownloadSalesButton, DownloadSalesError } from '../components/DownloadSalesButton'
import { NoSales } from '../components/NoSales'
import { SalesCards } from '../components/SalesCards'
import { SalesFilters } from '../components/SalesFilters'
import { SalesTable } from '../components/SalesTable'
import { SalesTotals } from '../components/SalesTotals'
import { useAffiliateSales } from '../hooks/useAffiliateSales'
import { useDownloadSales } from '../hooks/useDownloadSales'
import { useSalesFilters } from '../hooks/useSalesFilters'
import { useSalesScope } from '../hooks/useSalesScope'

const DESKTOP_QUERY = '(min-width: 768px)'

/**
 * Error con "Reintentar", sin datos o en lugar de la lista (A3).
 * @param {{ onRetry: () => void, isRetrying: boolean }} props
 */
function LoadError({ onRetry, isRetrying }) {
  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <StatusCard
        showLogo={false}
        titleAs="h2"
        title="No pudimos cargar tus ventas"
        description="Revisá tu conexión y probá de nuevo."
      >
        <Button onClick={onRetry} isLoading={isRetrying}>
          Reintentar
        </Button>
      </StatusCard>
    </div>
  )
}

/**
 * Ventas (4.4): cada reserva del alcance del afiliado. Solo con «Detalle por reserva» (FR-001); todos
 * los roles ven lo mismo y en pausa se ve igual (FR-004, FR-021). Qué se muestra: tabla "Qué se
 * muestra" del plan.
 */
export default function SalesPage() {
  const { id: affiliateId } = useOutletContext().affiliate
  // Al cambiar de afiliado, la página se vuelve a crear y los filtros vuelven al inicio.
  return <SalesDetail key={affiliateId} />
}

function SalesDetail() {
  const { affiliate, country, can_choose_origin: seesAllSales, commission_mode: commissionMode } = useOutletContext()
  const { id: affiliateId, currency, shares_links: sharesLinks } = affiliate
  const canChooseOrigin = sharesLinks && seesAllSales
  const showsCommission = commissionMode !== 'none'
  const today = getToday(country)

  const scope = useSalesScope(affiliateId)
  const salesFilters = useSalesFilters({
    country,
    canChooseOrigin,
    showsCommission,
    scope: scope.data,
    isScopeSettled: !scope.isPending,
  })
  const { filters, query } = salesFilters
  const sales = useAffiliateSales(affiliateId, query, { enabled: salesFilters.isReady })
  const download = useDownloadSales(affiliateId)
  const now = useNow()
  const { data } = sales

  const listRef = useRef(/** @type {HTMLDivElement | null} */ (null))
  const tableTitleRef = useRef(/** @type {HTMLTableCaptionElement | null} */ (null))
  const cardsTitleRef = useRef(/** @type {HTMLHeadingElement | null} */ (null))
  const focusAfterPageChange = useRef(false)

  const isUpdating = sales.isFetching && sales.isShowingPrevious
  // Falla con datos a la vista: se conservan filtros y totales, y el error reemplaza la lista.
  const hasErrorWithData = sales.isError && Boolean(data)
  const hasData = Boolean(data) && !sales.isSectionDisabled
  const hasOnlyPeriod = !filters.venueId && !filters.eventId && filters.origin === 'all' && filters.status === 'all'

  // Al cambiar de página, cuando llega la nueva, el foco va al título de la lista (D13).
  const isPageShown = data?.page === salesFilters.page && !sales.isShowingPrevious
  useEffect(() => {
    if (!focusAfterPageChange.current || !isPageShown) return
    focusAfterPageChange.current = false
    const title = window.matchMedia(DESKTOP_QUERY).matches ? tableTitleRef.current : cardsTitleRef.current
    title?.focus({ preventScroll: true })
  }, [isPageShown])

  /** @param {number} page */
  const goToPage = (page) => {
    focusAfterPageChange.current = true
    salesFilters.goToPage(page)
    listRef.current?.scrollIntoView({ block: 'start' })
  }

  const retry = () => {
    sales.refetch()
    // Si fallaron los venues y eventos, se vuelven a pedir con la lista.
    if (scope.isError) scope.refetch()
  }

  const description = `Reservas de tus venues y eventos${
    sharesLinks && !seesAllSales ? '' : ', incluidas las que no vinieron de tus links'
  }.`

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Ventas</h1>
          <p className="text-15 text-ink-muted">{description}</p>
        </div>
        <DownloadSalesButton
          isDisabled={!hasData || sales.isError}
          isPreparing={download.isPending}
          onDownload={() => download.mutate(query)}
        />
      </div>
      {download.isError && <DownloadSalesError onRetry={() => download.mutate(query)} />}

      {sales.isError && !data && !sales.isSectionDisabled && (
        <LoadError onRetry={retry} isRetrying={sales.isFetching} />
      )}
      {/* Con la sección apagada se espera a que la configuración lleve a /panel. */}
      {((!sales.isError && !data) || sales.isSectionDisabled) && <Spinner className="flex-1" />}

      {hasData && (
        <>
          <div className="flex flex-col gap-3">
            <SalesFilters
              filters={filters}
              selectedPeriod={salesFilters.selectedPeriod}
              activeCount={salesFilters.activeCount}
              scope={scope.data}
              canChooseOrigin={canChooseOrigin}
              showsCommission={showsCommission}
              today={today}
              onPeriodChange={salesFilters.selectPeriod}
              onRangeApply={salesFilters.applyRange}
              onVenueChange={salesFilters.selectVenue}
              onEventChange={salesFilters.selectEvent}
              onOriginChange={salesFilters.selectOrigin}
              onStatusChange={salesFilters.selectStatus}
            />
            <p className="text-13 leading-tight text-ink-muted">
              {isUpdating ? (
                <span aria-hidden="true">Actualizando…</span>
              ) : (
                formatUpdatedAt(data.updatedAt, now).replace(/^a/, 'A')
              )}
            </p>
            {/* Aparte, para no anunciar cada minuto el tiempo transcurrido. */}
            <p role="status" className="sr-only">
              {isUpdating && 'Actualizando…'}
            </p>
          </div>

          <div
            aria-busy={isUpdating}
            className={`flex flex-col gap-5.5 transition-opacity ${isUpdating ? 'opacity-60' : ''}`}
          >
            <SalesTotals totals={data.totals} country={country} currency={currency} />

            {hasErrorWithData && <LoadError onRetry={retry} isRetrying={sales.isFetching} />}
            {!hasErrorWithData && (
              <div ref={listRef} className="flex scroll-mt-4 flex-col gap-3">
                <div className="overflow-hidden rounded-card border border-line bg-white">
                  {data.totalRows === 0 ? (
                    hasOnlyPeriod ? (
                      <NoSales variant="empty" />
                    ) : (
                      <NoSales variant="no-results" onShowAll={salesFilters.showAll} />
                    )
                  ) : (
                    <>
                      <SalesTable
                        sales={data.sales}
                        totals={data.totals}
                        country={country}
                        currency={currency}
                        today={today}
                        titleRef={tableTitleRef}
                      />
                      <SalesCards
                        sales={data.sales}
                        totals={data.totals}
                        country={country}
                        currency={currency}
                        today={today}
                        titleRef={cardsTitleRef}
                      />
                      <p className="border-t border-line px-4 py-3.5 text-13 text-ink-muted">
                        Los datos de clientes se muestran parcialmente por privacidad.
                      </p>
                    </>
                  )}
                </div>
                <Pagination
                  label="Páginas de reservas"
                  page={data.page}
                  pageSize={data.pageSize}
                  totalRows={data.totalRows}
                  country={country}
                  onPageChange={goToPage}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
