import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { parseExact } from '@/mocks/parse-exact'
import { getPastEvents, SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, getToday, TIME_ZONES } from '@/utils/period'
import { salesEventsSchema, salesExportSchema, salesPageSchema, salesVenuesSchema } from '../schemas/sales.schema'

// Casos en specs/006-affiliate-sales/quickstart.md. Misma forma que el backend
// (contracts/api.md).

/** Reservas por día y por unidad de peso del catálogo: "Listas largas" llega a unas 5.000 por mes (SC-005). */
const DAILY_RESERVATIONS = { short: 5, long: 22, empty: 0 }

/** Las reservas de un evento empiezan 60 días antes. */
const SALES_DAYS_BEFORE_EVENT = 60
/** "Temporada Grande 2026" no tiene fechas en el catálogo: igual que en Eventos (spec 005). */
const SEASON_DAYS_BEFORE = 30
const SEASON_DAYS_AFTER = 60
/** La comisión se confirma 48 h después del evento o de la estadía. */
const CONFIRMATION_DAYS = 2

const EVENT_TICKETS = [540, 540, 610, 820, 1080]
const STAY_TICKETS = [120, 180, 240, 310]
/** Simulan la regla de comisión; el portal nunca la recibe (FR-022). */
const LINK_RATE = 0.03
const EVENT_RATE = 0.0075
const CANCELLED_SHARE = 0.04
const LINK_SHARE = 0.15
/** Lugares que se compraron junto con el anterior: una compra, varias filas. */
const SAME_PURCHASE_SHARE = 0.06
const NO_CODE_SHARE = 0.03
/** Lo que tarda el CSV que se prepara aparte. */
const EXPORT_DURATION_MS = 5000

const INITIALS = ['J', 'R', 'C', 'L', 'A', 'M', 'E', 'D', 'S', 'P', 'G', 'V', 'N', 'T']

// En memoria: el caso "Falla al filtrar" vuelve a empezar al recargar.
const loadedAffiliates = new Set()
/** CSV que se preparan aparte, por id. */
const queuedExports = new Map()

/**
 * Número entre 0 y 1, siempre igual para el mismo texto: las reservas no cambian entre recargas (D11).
 * @param {string} text
 */
function getNoise(text) {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0), 16777619)
  return (value >>> 0) / 4294967296
}

/**
 * @template T
 * @param {T[]} items
 * @param {number} noise
 * @returns {T}
 */
const pick = (items, noise) => items[Math.floor(noise * items.length)]

/** @param {number} amount */
const roundCents = (amount) => Math.round(amount * 100) / 100

/** @param {number} affiliateId */
function getAffiliate(affiliateId) {
  const affiliate = findMockAffiliate(affiliateId)
  if (!affiliate) mockError(403, 'No tenés acceso a este afiliado.', 19028)
  return affiliate
}

/**
 * Sin «Detalle por reserva» no se entrega nada (FR-003).
 * @param {number} affiliateId
 */
function getAffiliateWithSection(affiliateId) {
  const affiliate = getAffiliate(affiliateId)
  if (!affiliate.access.sections.sales) mockError(403, 'Esta sección no está disponible.', 19029)
  return affiliate
}

/**
 * Además, las fallas simuladas.
 * @param {number} affiliateId
 */
function getSalesAffiliate(affiliateId) {
  const affiliate = getAffiliateWithSection(affiliateId)
  const { behavior } = affiliate
  if (behavior.salesFail || (behavior.failsAfterFirst && loadedAffiliates.has(affiliateId))) {
    throw new ApiError({ code: 'NETWORK_ERROR' })
  }
  return affiliate
}

/**
 * Venues y eventos del afiliado. El catálogo compartido usa nombres cortos como id; acá, la posición en el
 * catálogo, como en Mi panel y Eventos: así `/ventas?evento=<id>` encuentra el evento (spec 005 D19).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 */
function getScope({ behavior }) {
  const { venues, events } = SCOPES[behavior.scope ?? 'short']
  const venueIds = Object.fromEntries(venues.map(({ id }, index) => [id, index + 1]))
  const allEvents = [...events, ...getPastEvents(venues.map(({ id }) => id), behavior.extraPastEvents)]
  return {
    venues: venues.map((venue) => ({ ...venue, id: venueIds[venue.id] })),
    events: allEvents.map((event, index) => ({ ...event, id: index + 1, venueId: venueIds[event.venueId] })),
  }
}

/**
 * De dónde salen las reservas: cada evento (en sus fechas) y las estadías de cada venue sin evento.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {string} today
 */
function getSources(affiliate, today) {
  const scope = getScope(affiliate)
  const venueNames = Object.fromEntries(scope.venues.map(({ id, name }) => [id, name]))

  const events = scope.events.map(({ id, name, venueId, weight, startsIn, days }) => {
    const dateFrom = startsIn === undefined ? addDays(today, -SEASON_DAYS_BEFORE) : addDays(today, startsIn)
    const dateTo = startsIn === undefined ? addDays(today, SEASON_DAYS_AFTER) : addDays(dateFrom, days - 1)
    return {
      id,
      weight,
      event: { id, name },
      venue: { id: venueId, name: venueNames[venueId] },
      salesFrom: addDays(dateFrom, -SALES_DAYS_BEFORE_EVENT),
      salesTo: dateTo,
      // Por confirmar hasta 48 h después de que termina (FR-011).
      pendingUntil: addDays(dateTo, CONFIRMATION_DAYS),
      tickets: EVENT_TICKETS,
    }
  })
  const stays = scope.venues.map(({ id, name, weight }) => ({
    id: `estadia-${id}`,
    weight: weight / 2,
    venue: { id, name },
    tickets: STAY_TICKETS,
  }))
  return [...events, ...stays]
}

/**
 * Hora actual en el país, "HH:MM".
 * @param {'mx' | 'ar'} country
 */
const getNowTime = (country) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONES[country], hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    new Date(),
  )

/**
 * Todas las reservas del período con todos sus datos (antes de aplicar la configuración). Sin fechas, desde
 * la primera reserva de su primer evento.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ date_from?: string, date_to?: string }} range
 */
function buildSales(affiliate, { date_from: dateFrom, date_to: dateTo }) {
  const { affiliateId, access, behavior } = affiliate
  if (behavior.neverSold) return []

  const today = getToday(access.country)
  const nowTime = getNowTime(access.country)
  const perDay = DAILY_RESERVATIONS[behavior.scope ?? 'short']
  const sources = getSources(affiliate, today)
  const firstDay = sources.reduce((first, { salesFrom }) => (salesFrom && salesFrom < first ? salesFrom : first), today)
  const lastDay = dateTo && dateTo < today ? dateTo : today
  const sales = []

  for (let day = dateFrom ?? firstDay; day <= lastDay; day = addDays(day, 1)) {
    for (const [sourceIndex, source] of sources.entries()) {
      if (source.weight === 0 || (source.salesFrom && (day < source.salesFrom || day > source.salesTo))) continue
      const count = Math.floor(perDay * source.weight * (0.5 + getNoise(`${affiliateId}|${day}|${source.id}`)))
      let purchase = null

      for (let index = 0; index < count; index += 1) {
        const id = `${affiliateId}-${day}-${source.id}-${index}`
        const noise = (salt) => getNoise(`${id}|${salt}`)
        // Mismo número para el mismo lugar en cada recarga: día, evento o venue, y orden en el día.
        const saleId = (Date.parse(day) / 86_400_000) * 1_000_000 + sourceIndex * 1000 + index + 1
        const isSamePurchase = purchase && noise('p') < SAME_PURCHASE_SHARE
        if (!isSamePurchase) {
          purchase = {
            time: `${String(8 + Math.floor(noise('h') * 16)).padStart(2, '0')}:${String(Math.floor(noise('m') * 60)).padStart(2, '0')}`,
            origin: noise('o') < LINK_SHARE ? 'links' : 'event',
            customer: `${pick(INITIALS, noise('n'))}*** ${pick(INITIALS, noise('a'))}.`,
            reservation: {
              id: saleId,
              code: noise('nc') < NO_CODE_SHARE ? null : `SK-${String(100000 + Math.floor(noise('code') * 899999))}`,
            },
          }
        }
        const { time, origin, customer, reservation } = purchase
        if (day === today && time > nowTime) continue

        // Sin links, todas son ventas del evento; con links y sin "todas las ventas", solo las suyas.
        if (!access.sharesLinks && origin === 'links') continue
        if (access.sharesLinks && !access.canChooseOrigin && origin === 'event') continue

        const amount = pick(source.tickets, noise('t'))
        const isCancelled = noise('c') < CANCELLED_SHARE
        // Una estadía se confirma 48 h después; la reserva de un evento, 48 h después de que termina.
        const isPending = source.pendingUntil ? today <= source.pendingUntil : day >= addDays(today, -CONFIRMATION_DAYS)
        const rate = origin === 'links' ? LINK_RATE : behavior.commissionOnlyOwn ? 0 : EVENT_RATE

        sales.push({
          id: saleId,
          date: `${day} ${time}:00`,
          reservation,
          event: source.event,
          venue: source.venue,
          customer,
          origin,
          amount,
          commission: isCancelled ? 0 : roundCents(amount * rate),
          commissionStatus: isCancelled ? 'cancelled' : isPending ? 'pending' : 'confirmed',
        })
      }
    }
  }

  // De la más nueva a la más vieja (FR-006).
  return sales.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
}

/**
 * Valida los filtros como el servidor y devuelve las reservas que los cumplen.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ date_from?: string, date_to?: string, venue_id?: number, event_id?: number, origin?: string, commission_status?: string }} params
 */
function getFilteredSales(affiliate, { venue_id: venueId, event_id: eventId, origin, commission_status: status, ...range }) {
  const scope = getScope(affiliate)
  const { showsOrigin, showsCommission } = getVisibility(affiliate.access)
  if (origin && !showsOrigin) mockError(422, { origin: ['Tu cuenta no permite elegir el origen de las ventas.'] })
  if (status && !showsCommission) {
    mockError(422, { commission_status: ['Tu cuenta no permite filtrar por el estado de la comisión.'] })
  }
  const isOutOfScope =
    (venueId && !scope.venues.some(({ id }) => id === venueId)) ||
    (eventId && !scope.events.some(({ id }) => id === eventId))
  if (isOutOfScope) mockError(404, 'No se encontró el venue o el evento.')

  return buildSales(affiliate, range).filter(
    (sale) =>
      (!venueId || sale.venue.id === venueId) &&
      (!eventId || sale.event?.id === eventId) &&
      (!origin || sale.origin === origin) &&
      (!status || sale.commissionStatus === status),
  )
}

/**
 * Quita lo que la configuración oculta (FR-009, FR-010).
 * @param {import('@/mocks/affiliates').MockAffiliate['access']} access
 */
function getVisibility(access) {
  return {
    showsOrigin: access.sharesLinks && access.canChooseOrigin,
    showsAmount: access.commissionMode !== 'amount',
    showsCommission: access.commissionMode !== 'none',
  }
}

/**
 * @param {ReturnType<typeof buildSales>[number]} sale
 * @param {ReturnType<typeof getVisibility>} visibility
 */
function toVisibleSale(sale, { showsOrigin, showsAmount, showsCommission }) {
  return {
    id: sale.id,
    date: sale.date,
    reservation: sale.reservation,
    customer: sale.customer,
    event: sale.event ?? null,
    venue: sale.venue,
    attributed: showsOrigin ? sale.origin === 'links' : undefined,
    value: showsAmount ? sale.amount : undefined,
    commission: showsCommission ? sale.commission : undefined,
    commission_status: showsCommission ? sale.commissionStatus : undefined,
  }
}

/**
 * Totales por compra: es anulada la que tiene todos sus lugares anulados (FR-018).
 * @param {ReturnType<typeof buildSales>} sales
 * @param {ReturnType<typeof getVisibility>} visibility
 */
function getTotals(sales, { showsOrigin, showsAmount, showsCommission }) {
  const valid = sales.filter(({ commissionStatus }) => commissionStatus !== 'cancelled')
  const sum = (items, field) => roundCents(items.reduce((total, item) => total + item[field], 0))
  const countPurchases = (items) => new Set(items.map(({ reservation }) => reservation.id)).size
  return {
    sales: countPurchases(valid),
    link_sales: showsOrigin ? countPurchases(valid.filter(({ origin }) => origin === 'links')) : undefined,
    cancelled_sales: countPurchases(sales) - countPurchases(valid),
    value: showsAmount ? sum(valid, 'amount') : undefined,
    commission: showsCommission ? sum(valid, 'commission') : undefined,
    pending: showsCommission
      ? sum(
          valid.filter(({ commissionStatus }) => commissionStatus === 'pending'),
          'commission',
        )
      : undefined,
  }
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/ventas`.
 * @param {number} affiliateId
 * @param {Parameters<typeof getFilteredSales>[1] & { page: number, per_page: number }} params
 */
export async function getAffiliateSales(affiliateId, { page, per_page: perPage, ...filters }) {
  await simulateLatency()
  const affiliate = getSalesAffiliate(affiliateId)
  const sales = getFilteredSales(affiliate, filters)
  loadedAffiliates.add(affiliateId)

  const visibility = getVisibility(affiliate.access)
  return mockResponse(
    parseExact(salesPageSchema, {
      data: sales.slice((page - 1) * perPage, page * perPage).map((sale) => toVisibleSale(sale, visibility)),
      summary: getTotals(sales, visibility),
      pagination: {
        current_page: page,
        last_page: Math.max(1, Math.ceil(sales.length / perPage)),
        per_page: perPage,
        total: sales.length,
      },
    }),
  )
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/alcance`, solo con los venues.
 * @param {number} affiliateId
 */
export async function getSalesVenues(affiliateId) {
  await simulateLatency()
  const { venues } = getScope(getAffiliate(affiliateId))
  return mockResponse(parseExact(salesVenuesSchema, { venues: venues.map(({ id, name }) => ({ id, name })) }))
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/ventas/eventos`: los que ya empezaron a venderse, y el pedido.
 * @param {number} affiliateId
 * @param {{ event_id?: number }} params
 */
export async function getSalesEvents(affiliateId, { event_id: eventId }) {
  await simulateLatency()
  const affiliate = getAffiliateWithSection(affiliateId)
  const today = getToday(affiliate.access.country)
  const { events } = getScope(affiliate)
  const soldIds = affiliate.behavior.neverSold
    ? []
    : getSources(affiliate, today)
        .filter(({ event, weight, salesFrom }) => event && weight > 0 && salesFrom <= today)
        .map(({ event }) => event.id)
  return mockResponse(
    parseExact(
      salesEventsSchema,
      events
        .filter(({ id }) => id === eventId || soldIds.includes(id))
        .map(({ id, name, venueId }) => ({ id, name, venue_id: venueId }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    ),
  )
}

/** @param {string | number | undefined} value */
function toCsvCell(value) {
  const text = value === undefined ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

const ORIGIN_TEXTS = { links: 'Vía tu link', event: 'Venta del evento' }
const STATUS_TEXTS = { pending: 'Por confirmar', confirmed: 'Confirmada', cancelled: 'Anulada' }

/**
 * CSV con todas las reservas de los filtros, como lo arma el servidor (D8).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {Parameters<typeof getFilteredSales>[1]} filters
 */
function createCsv(affiliate, filters) {
  const { showsOrigin, showsAmount, showsCommission } = getVisibility(affiliate.access)
  const columns = [
    ['Fecha', (sale) => sale.date.slice(0, 16)],
    ['Reserva', ({ reservation }) => reservation.code ?? reservation.id],
    ['Evento', (sale) => sale.event?.name],
    ['Venue', (sale) => sale.venue.name],
    ['Cliente', (sale) => sale.customer],
    ...(showsOrigin ? [['Origen', (sale) => ORIGIN_TEXTS[sale.origin]]] : []),
    ...(showsAmount ? [['Monto', (sale) => sale.amount.toFixed(2)]] : []),
    ...(showsCommission
      ? [
          ['Tu comisión', (sale) => sale.commission.toFixed(2)],
          ['Estado', (sale) => STATUS_TEXTS[sale.commissionStatus]],
        ]
      : []),
  ]
  const rows = getFilteredSales(affiliate, filters).map((sale) =>
    columns.map(([, getValue]) => toCsvCell(getValue(sale))).join(','),
  )
  const header = columns.map(([name]) => name).join(',')
  // El BOM hace que Excel lea bien los acentos.
  return new Blob([`\uFEFF${[header, ...rows].join('\n')}`], { type: 'text/csv;charset=utf-8' })
}

/**
 * Igual que `GET portal-afiliados/{id_afiliado}/ventas/exportar`: el archivo, o 202 si se prepara aparte.
 * @param {number} affiliateId
 * @param {Parameters<typeof getFilteredSales>[1]} filters
 * @returns {Promise<{ status: number, data: Blob }>}
 */
export async function requestSalesExport(affiliateId, filters) {
  await simulateLatency()
  const affiliate = getSalesAffiliate(affiliateId)
  if (affiliate.behavior.salesExportFails) throw new ApiError({ code: 'NETWORK_ERROR' })
  const file = createCsv(affiliate, filters)
  if (!affiliate.behavior.salesExportQueued) return { status: 200, data: file }

  const id = queuedExports.size + 1
  queuedExports.set(id, { file, readyAt: Date.now() + EXPORT_DURATION_MS })
  const { data } = mockResponse(parseExact(salesExportSchema, { id, estado: 'pending' }))
  return { status: 202, data: new Blob([JSON.stringify(data)]) }
}

/**
 * Igual que `GET exportaciones/{id}`.
 * @param {number} exportId
 */
export async function getSalesExportStatus(exportId) {
  await simulateLatency()
  const isReady = Date.now() >= queuedExports.get(exportId).readyAt
  return mockResponse(parseExact(salesExportSchema, { id: exportId, estado: isReady ? 'completed' : 'processing' }))
}

/**
 * Igual que `GET exportaciones/{id}/descargar`.
 * @param {number} exportId
 */
export async function getSalesExportFile(exportId) {
  await simulateLatency()
  return { data: queuedExports.get(exportId).file }
}
