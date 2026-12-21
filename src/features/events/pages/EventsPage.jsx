import { useState } from 'react'
import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Spinner } from '@/components/Spinner'
import { StatusCard } from '@/components/StatusCard'
import { useNow } from '@/hooks/useNow'
import { formatUpdatedAt } from '@/utils/results-format'
import { EventCards } from '../components/EventCards'
import { EventFilters } from '../components/EventFilters'
import { EventTotals } from '../components/EventTotals'
import { EventsTable } from '../components/EventsTable'
import { NoEvents } from '../components/NoEvents'
import { useAffiliateEvents } from '../hooks/useAffiliateEvents'

/** @type {{ status: import('../schemas/events.schema').EventStatus, venueId: string }} */
const INITIAL_FILTERS = { status: 'upcoming', venueId: '' }

/**
 * Error con "Reintentar", sin datos o en lugar de la lista (A3, FR-016).
 * @param {{ onRetry: () => void, isRetrying: boolean }} props
 */
function LoadError({ onRetry, isRetrying }) {
  return (
    <div className="flex flex-1 items-center justify-center">
      <StatusCard
        showLogo={false}
        titleAs="h2"
        title="No pudimos cargar tus eventos"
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
 * Resumen de eventos (4.7). La configuración del afiliado llega por el contexto de la ruta; todos los
 * roles ven lo mismo y en pausa se ve igual (FR-002, FR-017). Qué se muestra: tabla "Qué se muestra"
 * del plan.
 */
export default function EventsPage() {
  const { id: affiliateId } = useOutletContext().affiliate
  // Al cambiar de afiliado, la página se vuelve a crear y los filtros vuelven al inicio (E23).
  return <EventsSummary key={affiliateId} />
}

function EventsSummary() {
  const { affiliate, country, sections } = useOutletContext()
  const { id: affiliateId, currency } = affiliate
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const events = useAffiliateEvents(affiliateId, {
    status: filters.status,
    venueId: filters.venueId || undefined,
  })
  const now = useNow()
  const { data } = events

  /** @param {import('../schemas/events.schema').EventStatus} status */
  const showStatus = (status) => setFilters((current) => ({ ...current, status }))
  const showAllVenues = () => setFilters((current) => ({ ...current, venueId: '' }))

  const isUpdating = events.isFetching && events.isShowingPrevious
  // Falla con datos a la vista: se conservan filtros y totales, y el error reemplaza la lista.
  const hasErrorWithData = events.isError && Boolean(data)
  const isEmpty = data?.totals.events === 0 && !filters.venueId

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Resumen de eventos</h1>
        <p className="text-15 text-ink-muted">Los eventos donde participás y cómo le está yendo a cada uno.</p>
      </div>

      {events.isError && !data && !events.isSectionDisabled && (
        <LoadError onRetry={() => events.refetch()} isRetrying={events.isFetching} />
      )}
      {/* Con la sección apagada se espera a que la configuración lleve a /panel. */}
      {((!events.isError && !data) || events.isSectionDisabled) && <Spinner className="flex-1" />}
      {data && !events.isSectionDisabled && isEmpty && <NoEvents variant="empty" />}

      {data && !events.isSectionDisabled && !isEmpty && (
        <>
          <div className="flex flex-col gap-3">
            <EventFilters
              status={filters.status}
              venueId={filters.venueId}
              venues={data.venues}
              onStatusChange={showStatus}
              onVenueChange={(venueId) => setFilters((current) => ({ ...current, venueId }))}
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
            <EventTotals
              totals={data.totals}
              includesServiceCharge={data.includesServiceCharge}
              country={country}
              currency={currency}
            />

            {hasErrorWithData && <LoadError onRetry={() => events.refetch()} isRetrying={events.isFetching} />}
            {!hasErrorWithData && data.events.length === 0 && (
              <>
                {filters.status === 'upcoming' && !filters.venueId ? (
                  <NoEvents variant="no-upcoming" onShowStatus={showStatus} />
                ) : (
                  <NoEvents
                    variant="no-results"
                    status={filters.status}
                    onShowAllVenues={filters.venueId ? showAllVenues : undefined}
                  />
                )}
              </>
            )}
            {!hasErrorWithData && data.events.length > 0 && (
              <div className="flex flex-col gap-3">
                {/* Mismo orden en que llegan (FR-009): lo decide el sistema de Seeker. */}
                <EventsTable
                  events={data.events}
                  totals={data.totals}
                  country={country}
                  currency={currency}
                  canOpenSales={sections.reservation_detail}
                />
                <EventCards
                  events={data.events}
                  totals={data.totals}
                  country={country}
                  currency={currency}
                  canOpenSales={sections.reservation_detail}
                />
                <p className="text-xs leading-snug text-ink-muted">
                  Solo aparecen eventos de tu alcance.{' '}
                  {data.includesServiceCharge
                    ? 'Los montos incluyen service charge y no incluyen extras ni seguros.'
                    : 'Los montos no incluyen service charge, extras ni seguros.'}
                  {/* Sin «Detalle por reserva» los eventos no enlazan a Ventas (spec 006 FR-002, A9). */}
                  {sections.reservation_detail && ' Clic en un evento → Ventas filtradas por ese evento.'}
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
