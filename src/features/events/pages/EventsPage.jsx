import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router'
import { Button } from '@/components/Button'
import { Pagination } from '@/components/Pagination'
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
import { useEventVenues } from '../hooks/useEventVenues'
import { getValueNote } from '../utils/event-format'

/** @type {import('../schemas/events.schema').EventsQuery} */
const INITIAL_FILTERS = { when: 'upcoming', page: 1 }

/** Desde este ancho se ve la tabla en lugar de las tarjetas (FR-018). */
const DESKTOP_QUERY = '(min-width: 768px)'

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
  const access = useOutletContext()
  const { affiliate, country, sections } = access
  const { id: affiliateId, currency } = affiliate
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const events = useAffiliateEvents(affiliateId, filters)
  const venues = useEventVenues(affiliateId)
  const now = useNow()
  const { data } = events

  const listRef = useRef(/** @type {HTMLDivElement | null} */ (null))
  const tableTitleRef = useRef(/** @type {HTMLTableCaptionElement | null} */ (null))
  const cardsTitleRef = useRef(/** @type {HTMLHeadingElement | null} */ (null))
  const focusAfterPageChange = useRef(false)

  // Cualquier cambio de filtro vuelve a la primera página (FR-024) y deja el foco en el filtro.
  /** @param {Partial<import('../schemas/events.schema').EventsQuery>} changes */
  const updateFilters = (changes) => {
    focusAfterPageChange.current = false
    setFilters((current) => ({ ...current, ...changes, page: 1 }))
  }
  /** @param {import('../schemas/events.schema').EventStatus} when */
  const showStatus = (when) => updateFilters({ when })
  const showAllVenues = () => updateFilters({ venueId: undefined })

  // El venue elegido ya no está en el alcance: vuelve a "Todos mis venues" (D16).
  if (filters.venueId && venues.data && !venues.data.some(({ id }) => id === filters.venueId)) {
    setFilters((current) => ({ ...current, venueId: undefined, page: 1 }))
  }
  // Hay menos páginas que antes y la elegida ya no existe: vuelve a la primera (D18).
  if (data && !events.isShowingPrevious && filters.page > data.pagination.last_page) {
    setFilters((current) => ({ ...current, page: 1 }))
  }

  const isVenueNotFound = events.error?.status === 404
  const refetchVenues = venues.refetch
  useEffect(() => {
    if (isVenueNotFound) refetchVenues()
  }, [isVenueNotFound, refetchVenues])

  // Al cambiar de página, cuando llega la nueva, el foco va al título de la lista (D18). Una página ya
  // cargada se muestra enseguida: por eso también depende de `filters.page`.
  const isPageShown = data?.pagination.current_page === filters.page && !events.isShowingPrevious
  useEffect(() => {
    if (!focusAfterPageChange.current || !isPageShown) return
    focusAfterPageChange.current = false
    const title = window.matchMedia(DESKTOP_QUERY).matches ? tableTitleRef.current : cardsTitleRef.current
    title?.focus({ preventScroll: true })
  }, [filters.page, isPageShown])

  /** @param {number} page */
  const goToPage = (page) => {
    focusAfterPageChange.current = true
    setFilters((current) => ({ ...current, page }))
    listRef.current?.scrollIntoView({ block: 'start' })
  }

  const retry = () => {
    events.refetch()
    if (venues.isError) venues.refetch()
  }

  // Con un venue que salió del alcance se espera a los venues nuevos antes de mostrar el error.
  const isError = events.isError && !(isVenueNotFound && venues.isFetching)
  const isUpdating = events.isShowingPrevious && !isError
  // Falla con datos a la vista: se conservan filtros y totales, y el error reemplaza la lista.
  const hasErrorWithData = events.isShowingPrevious && isError
  // Con los datos de otros filtros no se sabe si hay eventos.
  const isEmpty = data?.summary.counts.all === 0 && !filters.venueId && !events.isShowingPrevious

  return (
    <div className="flex flex-1 flex-col gap-5.5">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">Resumen de eventos</h1>
        <p className="text-15 text-ink-muted">Los eventos donde participás y cómo le está yendo a cada uno.</p>
      </div>

      {isError && !data && !events.isAccessLost && <LoadError onRetry={retry} isRetrying={events.isFetching} />}
      {/* Sin acceso o con la sección apagada se espera a que la configuración lo resuelva. */}
      {((!isError && !data) || events.isAccessLost) && <Spinner className="flex-1" />}
      {data && !events.isAccessLost && isEmpty && <NoEvents variant="empty" />}

      {data && !events.isAccessLost && !isEmpty && (
        <>
          <div className="flex flex-col gap-3">
            <EventFilters
              when={filters.when}
              venueId={filters.venueId}
              venues={venues.data ?? []}
              onWhenChange={showStatus}
              onVenueChange={(venueId) => updateFilters({ venueId })}
            />
            <p className="text-13 leading-tight text-ink-muted">
              {isUpdating ? (
                <span aria-hidden="true">Actualizando…</span>
              ) : (
                formatUpdatedAt(events.receivedAt, now).replace(/^a/, 'A')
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
              totals={data.summary}
              withServiceCharge={access.with_service_charge}
              country={country}
              currency={currency}
            />

            {hasErrorWithData && <LoadError onRetry={retry} isRetrying={events.isFetching} />}
            {/* La lista vacía es de los filtros anteriores: todavía no se sabe si hay eventos con los nuevos. */}
            {isUpdating && data.events.length === 0 && <Spinner className="py-10" />}
            {!hasErrorWithData && !isUpdating && data.events.length === 0 && (
              <>
                {filters.when === 'upcoming' && !filters.venueId ? (
                  <NoEvents variant="no-upcoming" onShowStatus={showStatus} />
                ) : (
                  <NoEvents
                    variant="no-results"
                    status={filters.when}
                    onShowAllVenues={filters.venueId ? showAllVenues : undefined}
                  />
                )}
              </>
            )}
            {!hasErrorWithData && data.events.length > 0 && (
              <div ref={listRef} className="flex scroll-mt-4 flex-col gap-3">
                {/* Mismo orden en que llegan (FR-009): lo decide el sistema de Seeker. */}
                <EventsTable
                  events={data.events}
                  totals={data.summary}
                  titleRef={tableTitleRef}
                  country={country}
                  currency={currency}
                  canOpenSales={sections.reservation_detail}
                />
                <EventCards
                  events={data.events}
                  totals={data.summary}
                  titleRef={cardsTitleRef}
                  country={country}
                  currency={currency}
                  canOpenSales={sections.reservation_detail}
                />
                <Pagination
                  label="Páginas de eventos"
                  page={data.pagination.current_page}
                  pageSize={data.pagination.per_page}
                  totalRows={data.pagination.total}
                  country={country}
                  onPageChange={goToPage}
                />
                <p className="text-xs leading-snug text-ink-muted">
                  Solo aparecen eventos de tu alcance.{data.summary.value !== undefined && ` ${getValueNote(access)}`}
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
