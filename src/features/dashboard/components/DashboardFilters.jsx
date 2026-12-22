import { SegmentedControl } from "@/components/SegmentedControl";
import { SelectField } from "@/components/SelectField";
import { CustomRangeForm } from "@/components/CustomRangeForm";

const PERIOD_OPTIONS = [
  { value: "week", label: "Esta semana" },
  { value: "month", label: "Este mes" },
  { value: "custom", label: "Personalizado" },
];

const ORIGIN_OPTIONS = [
  { value: "all", label: "Todas las ventas de mis eventos" },
  { value: "links", label: "Solo vía mis links" },
];

const GROUP_BY_OPTIONS = [
  { value: "week", label: "Semanal" },
  { value: "month", label: "Mensual" },
];

/**
 * Filtros del panel (FR-008 a FR-011). Pasan a otra línea si no entran, sin desplazar la página.
 * @param {{
 *   filters: import('../schemas/dashboard.schema').DashboardFilters,
 *   selectedPeriod: 'week' | 'month' | 'custom',
 *   scope?: import('../schemas/dashboard.schema').AffiliateScope,
 *   canChooseOrigin: boolean,
 *   today: string,
 *   onPeriodChange: (period: 'week' | 'month' | 'custom') => void,
 *   onRangeApply: (range: import('@/utils/period').CustomRange) => void,
 *   onVenueChange: (id: string) => void,
 *   onEventChange: (id: string) => void,
 *   onOriginChange: (origin: 'all' | 'links') => void,
 *   onGroupByChange: (groupBy: 'week' | 'month') => void,
 * }} props Sin `scope` (cargando o con error), venue y evento solo ofrecen "todos".
 */
export function DashboardFilters({
  filters,
  selectedPeriod,
  scope,
  canChooseOrigin,
  today,
  onPeriodChange,
  onRangeApply,
  onVenueChange,
  onEventChange,
  onOriginChange,
  onGroupByChange,
}) {
  const venues = scope?.venues ?? [];
  const events = (scope?.events ?? []).filter(
    ({ venue_id: venueId }) => !filters.venueId || venueId === filters.venueId,
  );
  const toOptions = (items) =>
    items.map(({ id, name }) => ({ value: String(id), label: name }));

  return (
    <section aria-label="Filtros" className="flex flex-col gap-3">
      {/* El período no está en el diseño de escritorio (A3): va en su propia fila, arriba de la del diseño. */}
      <SegmentedControl
        label="Período"
        options={PERIOD_OPTIONS}
        value={selectedPeriod}
        onChange={onPeriodChange}
        className="self-start max-sm:w-full"
      />
      {selectedPeriod === "custom" && (
        <CustomRangeForm
          today={today}
          defaultValues={{ dateFrom: filters.dateFrom, dateTo: filters.dateTo }}
          onApply={onRangeApply}
        />
      )}
      <div className="flex flex-wrap items-end gap-3">
        {/* Valores arbitrarios (Constitución III): 220 y 240 px son el ancho de "Venue" y "Evento"
            en el diseño de escritorio; desde 480 px entran los dos en una fila sin cortar el texto.
            Solo se usan aquí, por eso no son tokens. */}
        <div className="grid min-w-0 grow grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grow-0 lg:grid-cols-[13.75rem_15rem]">
          <SelectField
            label="Venue"
            placeholder={`Todos mis venues (${venues.length})`}
            options={toOptions(venues)}
            value={String(filters.venueId ?? "")}
            onChange={(event) => onVenueChange(event.target.value)}
            disabled={!scope}
          />
          <SelectField
            label="Evento"
            placeholder="Todos mis eventos"
            options={toOptions(events)}
            value={String(filters.eventId ?? "")}
            onChange={(event) => onEventChange(event.target.value)}
            disabled={!scope}
          />
        </div>
        <div className="flex flex-wrap gap-3 max-sm:w-full lg:ml-auto">
          {canChooseOrigin && (
            <SegmentedControl
              label="Qué ventas ver"
              options={ORIGIN_OPTIONS}
              value={filters.origin ?? "all"}
              onChange={onOriginChange}
              className="max-sm:w-full"
            />
          )}
          <SegmentedControl
            label="Agrupar el gráfico por"
            options={GROUP_BY_OPTIONS}
            value={filters.groupBy}
            onChange={onGroupByChange}
            className="max-sm:w-full"
          />
        </div>
      </div>
    </section>
  );
}
