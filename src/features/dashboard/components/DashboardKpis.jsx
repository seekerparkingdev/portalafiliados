import { formatChange, formatCount, formatMoney, formatPercent } from '@/utils/results-format'

/** Textos de la variación según el período elegido. */
const CHANGE_TEXTS = {
  week: {
    clicks: (change) => `Esta semana · ${change}`,
    sales: (change) => `${change} vs. semana pasada`,
  },
  month: {
    clicks: (change) => `Este mes · ${change}`,
    sales: (change) => `${change} vs. mes pasado`,
  },
  custom: {
    clicks: (change) => `${change} vs. período anterior`,
    sales: (change) => `${change} vs. período anterior`,
  },
}

const COLUMNS = { 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5' }

/**
 * Tamaño común a todas las cifras, según la más larga, para que ninguna se parta en dos líneas.
 * @param {string[]} figures
 */
function getFigureSize(figures) {
  const maxLength = Math.max(...figures.map((figure) => figure.length))
  if (maxLength > 11) return 'text-sm md:text-22 lg:text-15 xl:text-xl'
  if (maxLength > 9) return 'text-17 md:text-28 lg:text-xl xl:text-28'
  return 'text-22 md:text-28 lg:text-22 xl:text-28'
}

/**
 * Columnas que ocupa cada indicador, para que la última fila no deje huecos: 2 por fila en el celular y
 * 3 (de a 2 columnas sobre 6) en tabletas.
 * @param {number} index
 * @param {number} count
 */
function getSpans(index, count) {
  const isAloneOnMobile = count % 2 === 1 && index === count - 1
  const lastRowCount = count % 3
  const isInShortRow = index >= count - lastRowCount
  const tabletSpans = { 1: 'md:max-lg:col-span-6', 2: 'md:max-lg:col-span-3' }

  return `${isAloneOnMobile ? 'max-md:col-span-2' : ''} ${isInShortRow ? tabletSpans[lastRowCount] : 'md:max-lg:col-span-2'}`
}

/**
 * Indicadores del período. El valor y la comisión aparecen solo si vienen; los datos secundarios, si no son
 * `null`.
 * @param {{
 *   indicators: import('../schemas/dashboard.schema').Indicators,
 *   period: import('../schemas/dashboard.schema').DashboardFilters['period'],
 *   country: 'mx' | 'ar',
 *   currency: string,
 * }} props
 */
export function DashboardKpis({ indicators, period, country, currency }) {
  const { clicks, registrations, sales, value, commission } = indicators
  const {
    clicks_change: clicksChange,
    sales_change: salesChange,
    registration_rate: registrationRate,
    average_ticket: averageTicket,
  } = indicators
  const toMoney = (amount) => formatMoney(amount, { country, currency })
  const changeTexts = CHANGE_TEXTS[period]

  const kpis = [
    {
      label: 'Clicks',
      value: formatCount(clicks, country),
      note:
        clicksChange !== null && changeTexts.clicks(formatChange(clicksChange, country)),
    },
    {
      label: 'Registros',
      value: formatCount(registrations, country),
      note:
        registrationRate !== null && `${formatPercent(registrationRate, country)} de clicks`,
    },
    {
      label: 'Ventas',
      value: formatCount(sales, country),
      note: salesChange !== null && changeTexts.sales(formatChange(salesChange, country)),
    },
  ]
  if (value !== undefined) {
    kpis.push({
      label: 'Valor generado',
      value: toMoney(value),
      note: averageTicket !== null && `Ticket prom. ${toMoney(averageTicket)}`,
    })
  }
  if (commission !== undefined) {
    kpis.push({
      label: 'Tu comisión',
      value: toMoney(commission),
      note: 'Confirmada + pendiente',
      isCommission: true,
    })
  }
  const figureSize = getFigureSize(kpis.map(({ value: figure }) => figure))

  return (
    <dl className={`grid grid-cols-2 gap-3.5 md:grid-cols-6 ${COLUMNS[kpis.length]}`}>
      {kpis.map(({ label, value: figure, note, isCommission }, index) => (
        <div
          key={label}
          className={`min-w-0 rounded-card border px-4 py-3.5 md:px-5 md:py-4.5 ${getSpans(index, kpis.length)} ${isCommission ? 'border-warning-line bg-warning-bg text-warning' : 'border-line bg-white'}`}
        >
          <dt
            className={`text-13 leading-tight font-semibold ${isCommission ? '' : 'text-ink-muted'}`}
          >
            {label}
          </dt>
          <dd className={`leading-normal font-bold tracking-tight wrap-anywhere ${figureSize}`}>
            {figure}
          </dd>
          {note && (
            <dd
              className={`text-xs leading-tight font-medium ${isCommission ? '' : 'text-ink-muted'}`}
            >
              {note}
            </dd>
          )}
        </div>
      ))}
    </dl>
  )
}
