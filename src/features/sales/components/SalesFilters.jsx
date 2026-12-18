import { useId, useState } from 'react'
import { CustomRangeForm } from '@/components/CustomRangeForm'
import { SelectField } from '@/components/SelectField'

const PERIOD_OPTIONS = [
  { value: 'week', label: 'Esta semana' },
  { value: 'month', label: 'Este mes' },
  { value: 'custom', label: 'Personalizado' },
]

const ORIGIN_OPTIONS = [
  { value: 'all', label: 'Todas' },
  { value: 'links', label: 'Vía tus links' },
  { value: 'event', label: 'Ventas del evento' },
]

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: 'Por confirmar' },
  { value: 'confirmed', label: 'Confirmada' },
  { value: 'cancelled', label: 'Anulada' },
]

/**
 * Filtros de Ventas (FR-013). Desde 768 px, en una fila como el diseño (pasan a otra si no entran);
 * debajo, el período y "Filtros (n)", que despliega los demás (A6, D9). Origen solo si el afiliado ve
 * todas las ventas (A11) y Estado solo si ve la comisión. Sin alcance (cargando o con error), venue y
 * evento solo ofrecen "todos", como Mi panel.
 * @param {{
 *   filters: import('../hooks/useSalesFilters').SalesFilters,
 *   selectedPeriod: 'week' | 'month' | 'custom',
 *   activeCount: number,
 *   scope?: import('../schemas/sales.schema').SalesScope,
 *   canChooseOrigin: boolean,
 *   showsCommission: boolean,
 *   today: string,
 *   onPeriodChange: (period: 'week' | 'month' | 'custom') => void,
 *   onRangeApply: (range: import('@/utils/period').CustomRange) => void,
 *   onVenueChange: (id: string) => void,
 *   onEventChange: (id: string) => void,
 *   onOriginChange: (origin: 'all' | 'links' | 'event') => void,
 *   onStatusChange: (status: 'all' | 'pending' | 'confirmed' | 'cancelled') => void,
 * }} props
 */
export function SalesFilters({
  filters,
  selectedPeriod,
  activeCount,
  scope,
  canChooseOrigin,
  showsCommission,
  today,
  onPeriodChange,
  onRangeApply,
  onVenueChange,
  onEventChange,
  onOriginChange,
  onStatusChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const panelId = useId()
  const venues = scope?.venues ?? []
  const events = (scope?.events ?? []).filter(({ venueId }) => !filters.venueId || venueId === filters.venueId)
  const toOptions = (items) => items.map(({ id, name }) => ({ value: id, label: name }))

  return (
    <section aria-label="Filtros" className="flex flex-col gap-3 rounded-card border border-line bg-white p-4">
      {/* Valor arbitrario (Constitución III): 10 rem es el ancho mínimo en que "Todos mis eventos" entra
          sin cortarse; los campos se reparten la fila como en el diseño. Solo se usa aquí. */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]">
        <SelectField
          label="Período"
          placeholder={null}
          options={PERIOD_OPTIONS}
          value={selectedPeriod}
          onChange={(event) => onPeriodChange(event.target.value)}
        />
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((current) => !current)}
          className="min-h-11 rounded-button border border-secondary-line bg-white px-4 text-sm font-semibold text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action md:hidden"
        >
          Filtros{activeCount > 0 && ` (${activeCount})`}
        </button>
        {/* En el celular se ocultan hasta abrir "Filtros"; desde 768 px siempre están. */}
        <div id={panelId} className={`contents ${isOpen ? '' : 'max-md:hidden'}`}>
          <SelectField
            label="Venue"
            placeholder="Todos mis venues"
            options={toOptions(venues)}
            value={filters.venueId ?? ''}
            onChange={(event) => onVenueChange(event.target.value)}
            disabled={!scope}
          />
          <SelectField
            label="Evento"
            placeholder="Todos mis eventos"
            options={toOptions(events)}
            value={filters.eventId ?? ''}
            onChange={(event) => onEventChange(event.target.value)}
            disabled={!scope}
          />
          {canChooseOrigin && (
            <SelectField
              label="Origen"
              placeholder={null}
              options={ORIGIN_OPTIONS}
              value={filters.origin}
              onChange={(event) => onOriginChange(event.target.value)}
            />
          )}
          {showsCommission && (
            <SelectField
              label="Estado"
              placeholder={null}
              options={STATUS_OPTIONS}
              value={filters.status}
              onChange={(event) => onStatusChange(event.target.value)}
            />
          )}
        </div>
      </div>
      {selectedPeriod === 'custom' && (
        <CustomRangeForm
          today={today}
          defaultValues={{ dateFrom: filters.dateFrom, dateTo: filters.dateTo }}
          onApply={onRangeApply}
        />
      )}
    </section>
  )
}
