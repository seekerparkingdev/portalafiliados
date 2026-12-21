import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import { Alert } from '@/components/Alert'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { getToday } from '@/utils/period'
import { formatCount, formatEventDates, formatMoney } from '@/utils/results-format'
import { CopyLabel } from '@/components/CopyLabel'
import { DashboardFilters } from '../components/DashboardFilters'
import { DashboardHeading } from '../components/DashboardHeading'
import { DashboardKpis } from '../components/DashboardKpis'
import { LinkList } from '../components/LinkList'
import { MainLinkCard } from '../components/MainLinkCard'
import { NoSalesYet } from '../components/NoSalesYet'
import { PausedNotice } from '@/components/PausedNotice'
import { PaymentsCard } from '../components/PaymentsCard'
import { ResultsStatus } from '../components/ResultsStatus'
import { SalesChart } from '../components/SalesChart'
import { useCopyLink } from '@/hooks/useCopyLink'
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

/**
 * Texto del aviso de pausa (FR-026).
 * @param {{ showsPayments: boolean, showsLinkCommission: boolean }} options `showsPayments`: ve "Tus
 * pagos". `showsLinkCommission`: comparte links y ve su comisión.
 */
const getPausedDescription = ({ showsPayments, showsLinkCommission }) =>
  `Podés ver tu historial${showsPayments ? ' y cobrar lo pendiente' : ''}.${showsLinkCommission ? ' Tus links no generan comisiones nuevas.' : ''}`

/**
 * @param {number} count
 * @param {'mx' | 'ar'} country
 */
const formatSales = (count, country) => `${formatCount(count, country)} ${count === 1 ? 'venta' : 'ventas'}`

/**
 * Filas de "Mis venues": "6,210 clicks · 312 ventas".
 * @param {import('../schemas/dashboard.schema').VenueRow[]} venues
 * @param {{ country: 'mx' | 'ar', currency: string }} options
 * @returns {import('../components/LinkList').LinkListRow[]}
 */
const toVenueRows = (venues, { country, currency }) =>
  venues.map(({ id, name, clicks, sales, value, linkUrl }) => ({
    key: `venue-${id}`,
    name,
    detail: `${formatCount(clicks, country)} ${clicks === 1 ? 'click' : 'clicks'} · ${formatSales(sales, country)}`,
    value: value === undefined ? undefined : formatMoney(value, { country, currency }),
    linkUrl,
  }))

/**
 * Filas de "Mis eventos": "8 nov · 201 ventas", o el venue si el evento no tiene fechas. Los terminados
 * no tienen botón de copiar (FR-020).
 * @param {import('../schemas/dashboard.schema').EventRow[]} events
 * @param {{ country: 'mx' | 'ar', currency: string }} options
 * @returns {import('../components/LinkList').LinkListRow[]}
 */
const toEventRows = (events, { country, currency }) =>
  events.map(({ id, name, venueName, dateFrom, dateTo, isFinished, sales, value, linkUrl }) => ({
    key: `event-${id}`,
    name,
    detail: `${dateFrom ? formatEventDates({ from: dateFrom, to: dateTo ?? dateFrom }, country) : venueName} · ${formatSales(sales, country)}`,
    value: value === undefined ? undefined : formatMoney(value, { country, currency }),
    linkUrl: isFinished ? undefined : linkUrl,
  }))

/** Mi panel (4.2 y 4.6). La configuración del afiliado llega por el contexto de la ruta. */
export default function DashboardPage() {
  const access = useOutletContext()
  const { country, can_choose_origin: canChooseOrigin, commission_mode: commissionMode } = access
  const { id: affiliateId, name: affiliateName, currency, shares_links: sharesLinks, paused: isPaused } =
    access.affiliate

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
  // Los pagos salen del resumen: no cambian con los filtros (FR-012).
  const payments = summary.data?.payments

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      {/* En escritorio, la tarjeta del link va junto al saludo, como el diseño. */}
      <div className="flex flex-col gap-5.5 lg:flex-row lg:items-start lg:justify-between lg:gap-5">
        <div className="flex min-w-0 flex-col gap-4">
          <DashboardHeading
            affiliateName={affiliateName}
            linkSalesThisMonth={summary.data?.linkSalesThisMonth}
            showsCommission={commissionMode !== 'none'}
            isPaused={isPaused}
            country={country}
          />
          {isPaused && (
            <PausedNotice
              description={getPausedDescription({
                showsPayments: access.sections.payments && commissionMode !== 'none',
                showsLinkCommission: sharesLinks && commissionMode !== 'none',
              })}
            />
          )}
        </div>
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
              isDisabled={isPaused}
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
          {results.data && (
            <div aria-busy={results.isFetching} className={results.isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <DashboardKpis
                indicators={results.data.indicators}
                period={filters.period}
                country={country}
                currency={currency}
              />
            </div>
          )}

          {/* En el celular, después de los indicadores (FR-028); en escritorio, al final y lado a lado. */}
          {results.data && (
            <div
              aria-busy={results.isFetching}
              className={`grid gap-5.5 transition-opacity md:order-1 md:grid-cols-2 md:gap-5 ${results.isFetching ? 'opacity-60' : ''}`}
            >
              <LinkList
                title="Mis eventos"
                emptyText="Todavía no tenés eventos."
                rows={toEventRows(results.data.events, { country, currency })}
                showsAllLinks={access.sections.links}
                copiedKey={copiedKey}
                onCopy={copy}
                isCopyDisabled={isPaused}
                notice={failure?.key.startsWith('event-') && <CopyFailedAlert url={failure.url} />}
                // Única forma de llegar a Eventos en el celular (spec 005 FR-004).
                footerLink={
                  access.sections.events ? { to: '/eventos', label: 'Ver todos los eventos' } : undefined
                }
                className="md:col-start-2"
              />
              <LinkList
                title="Mis venues"
                emptyText="Todavía no tenés venues."
                rows={toVenueRows(results.data.venues, { country, currency })}
                showsAllLinks={access.sections.links}
                copiedKey={copiedKey}
                onCopy={copy}
                isCopyDisabled={isPaused}
                notice={failure?.key.startsWith('venue-') && <CopyFailedAlert url={failure.url} />}
                className="md:col-start-1 md:row-start-1"
              />
            </div>
          )}

          {/* En el celular, los pagos van antes del gráfico (FR-028); desde 768 px, a su derecha.
              Valor arbitrario (Constitución III): 300 px es el ancho de "Tus pagos" en el diseño;
              solo se usa aquí, por eso no es un token. */}
          <div
            className={`grid gap-5.5 md:gap-5 ${payments ? 'md:grid-cols-[minmax(0,1fr)_18.75rem]' : ''}`}
          >
            {payments && (
              <PaymentsCard
                payments={payments}
                country={country}
                currency={currency}
                className="md:col-start-2 md:row-start-1"
              />
            )}
            {/* Si falla un filtro, el error reemplaza solo los resultados (A9, FR-004); en el celular va
                antes que los pagos. */}
            {results.isError && (
              <div className="flex items-center justify-center max-md:-order-1 md:col-start-1 md:row-start-1">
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
            {!results.isError && !results.data && (
              <Spinner className="max-md:-order-1 md:col-start-1 md:row-start-1" />
            )}
            {results.data && (
              <div
                aria-busy={results.isFetching}
                className={`grid min-w-0 transition-opacity md:col-start-1 md:row-start-1 ${results.isFetching ? 'opacity-60' : ''}`}
              >
                {summary.data.hasSales ? (
                  <SalesChart chart={results.data.chart} country={country} />
                ) : (
                  <NoSalesYet sharesLinks={sharesLinks}>
                    {mainLink && (
                      <>
                        <Button onClick={() => copy('no-sales', mainLink.url)} isDisabled={isPaused}>
                          <CopyLabel label="Copiar mi link" isCopied={copiedKey === 'no-sales'} />
                        </Button>
                        {failure?.key === 'no-sales' && <CopyFailedAlert url={failure.url} />}
                      </>
                    )}
                  </NoSalesYet>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
