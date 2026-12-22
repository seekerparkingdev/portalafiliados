import { useId, useRef, useState } from 'react'
import {
  formatCount,
  formatDay,
  formatMonthAndYear,
  formatShortMonth,
  formatWeekNumber,
} from '@/utils/results-format'

const MAX_LABELS = 8

/**
 * Barra que crece desde abajo. Se dibuja más larga que el SVG para redondear solo las esquinas de arriba.
 * @param {{ ratio: number, x: string, className: string }} props `ratio` va de 0 a 1.
 */
function Bar({ ratio, x, className }) {
  if (ratio === 0) return null
  return (
    <rect x={x} y={`${(1 - ratio) * 100}%`} width="44%" height="110%" rx="4" className={className} />
  )
}

/**
 * Ventas y registros por semana o mes. Se entra con una sola tabulación y se recorre con las flechas.
 * @param {{
 *   chart: import('../schemas/dashboard.schema').Chart,
 *   country: 'mx' | 'ar',
 * }} props
 */
export function SalesChart({ chart: { group_by: groupBy, points }, country }) {
  const titleId = useId()
  const barsRef = useRef(null)
  const lastIndex = points.length - 1
  const [activeIndex, setActiveIndex] = useState(null)
  const [savedTabIndex, setTabIndex] = useState(lastIndex)
  // La cantidad de períodos cambia con los filtros.
  const tabIndex = Math.min(savedTabIndex, lastIndex)

  const isWeekly = groupBy === 'week'
  const maxValue = Math.max(1, ...points.flatMap(({ sales, registrations }) => [sales, registrations]))
  const labelStep = Math.ceil(points.length / MAX_LABELS)

  const getLabel = (start) => (isWeekly ? formatWeekNumber(start) : formatShortMonth(start, country))
  const getDetail = ({ start, sales, registrations }) => {
    const name = isWeekly ? `Semana del ${formatDay(start, country)}` : formatMonthAndYear(start, country)
    const salesText = `${formatCount(sales, country)} ${sales === 1 ? 'venta' : 'ventas'}`
    const registrationsText = `${formatCount(registrations, country)} ${registrations === 1 ? 'registro' : 'registros'}`
    return `${name}: ${salesText} · ${registrationsText}`
  }

  const handleKeyDown = (event) => {
    const targets = {
      ArrowLeft: tabIndex - 1,
      ArrowRight: tabIndex + 1,
      Home: 0,
      End: lastIndex,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    barsRef.current.children[Math.max(0, Math.min(target, lastIndex))].focus()
  }

  const handleFocus = (index) => {
    setTabIndex(index)
    setActiveIndex(index)
  }

  const activePoint = points[activeIndex]

  return (
    <section
      aria-labelledby={titleId}
      className="flex min-w-0 flex-col rounded-card border border-line bg-white p-4 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={titleId} className="text-lg leading-tight font-bold">
          Ventas y registros por {isWeekly ? 'semana' : 'mes'}
        </h2>
        <ul className="flex gap-3.5 text-xs font-medium text-ink-muted">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-xs bg-action" />
            Ventas
          </li>
          <li className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-xs border border-secondary bg-chart-registrations"
            />
            Registros
          </li>
        </ul>
      </div>

      {/* Los lectores de pantalla leen lo mismo en el nombre de cada botón. */}
      <p aria-hidden="true" className="mt-2 min-h-10 text-13 font-semibold text-ink-note sm:min-h-5">
        {activePoint && getDetail(activePoint)}
      </p>

      <div
        ref={barsRef}
        role="group"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setActiveIndex(null)}
        className="grid h-57.5 auto-cols-fr grid-flow-col border-b border-line"
      >
        {points.map((point, index) => (
          <button
            key={point.start}
            type="button"
            aria-label={getDetail(point)}
            tabIndex={index === tabIndex ? 0 : -1}
            onFocus={() => handleFocus(index)}
            onBlur={() => setActiveIndex(null)}
            onMouseEnter={() => setActiveIndex(index)}
            // Safari no enfoca los botones al hacer clic.
            onClick={() => handleFocus(index)}
            className={`flex min-w-0 justify-center rounded-t-xs pt-1 focus-visible:outline-2 focus-visible:outline-action ${index === activeIndex ? 'bg-track' : ''}`}
          >
            <svg aria-hidden="true" className="h-full w-full max-w-14">
              <Bar ratio={point.sales / maxValue} x="3%" className="fill-action" />
              <Bar
                ratio={point.registrations / maxValue}
                x="53%"
                className="fill-chart-registrations stroke-secondary"
              />
            </svg>
          </button>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="mt-2 grid auto-cols-fr grid-flow-col text-xs text-ink-muted"
      >
        {points.map(({ start }, index) => (
          <span key={start} className="flex min-w-0 justify-center whitespace-nowrap">
            {index % labelStep === 0 && getLabel(start)}
          </span>
        ))}
      </div>
    </section>
  )
}
