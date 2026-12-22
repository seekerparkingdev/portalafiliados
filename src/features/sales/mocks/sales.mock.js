import { ApiError } from '@/lib/api-error'
import { findMockAffiliate } from '@/mocks/affiliates'
import { parseExact } from '@/mocks/parse-exact'
import { SCOPES } from '@/mocks/scopes'
import { simulateLatency } from '@/mocks/simulate-latency'
import { addDays, getOldestStart, getToday, TIME_ZONES } from '@/utils/period'
import { salesPageSchema, salesScopeSchema } from '../schemas/sales.schema'

// Casos en specs/006-affiliate-sales/quickstart.md. Contrato propuesto en contracts/api.md.

const PAGE_SIZE = 50

/** Diferencia con UTC de cada país (sin horario de verano). */
const UTC_OFFSETS = { mx: '-06:00', ar: '-03:00' }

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

const INITIALS = ['J', 'R', 'C', 'L', 'A', 'M', 'E', 'D', 'S', 'P', 'G', 'V', 'N', 'T']

// En memoria: el caso "Falla al filtrar" vuelve a empezar al recargar.
const loadedAffiliates = new Set()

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
  if (!affiliate) throw new ApiError({ code: 'AFFILIATE_FORBIDDEN', status: 403 })
  return affiliate
}

/**
 * Sin «Detalle por reserva» no se entrega nada (FR-003); además, las fallas simuladas.
 * @param {number} affiliateId
 */
function getSalesAffiliate(affiliateId) {
  const affiliate = getAffiliate(affiliateId)
  if (!affiliate.access.sections.sales) throw new ApiError({ code: 'SECTION_DISABLED', status: 403 })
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
  const venueIds = Object.fromEntries(venues.map(({ id }, index) => [id, String(index + 1)]))
  return {
    venues: venues.map((venue) => ({ ...venue, id: venueIds[venue.id] })),
    events: events.map((event, index) => ({ ...event, id: String(index + 1), venueId: venueIds[event.venueId] })),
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
 * Todas las reservas del período con todos sus datos (antes de aplicar la configuración).
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {{ dateFrom: string, dateTo: string }} range
 */
function buildSales(affiliate, { dateFrom, dateTo }) {
  const { affiliateId, access, behavior } = affiliate
  if (behavior.neverSold) return []

  const today = getToday(access.country)
  const nowTime = getNowTime(access.country)
  const perDay = DAILY_RESERVATIONS[behavior.scope ?? 'short']
  const sources = getSources(affiliate, today)
  const sales = []

  for (let day = dateFrom; day <= dateTo && day <= today; day = addDays(day, 1)) {
    for (const source of sources) {
      if (source.weight === 0 || (source.salesFrom && (day < source.salesFrom || day > source.salesTo))) continue
      const count = Math.floor(perDay * source.weight * (0.5 + getNoise(`${affiliateId}|${day}|${source.id}`)))

      for (let index = 0; index < count; index += 1) {
        const id = `${affiliateId}-${day}-${source.id}-${index}`
        const noise = (salt) => getNoise(`${id}|${salt}`)
        const time = `${String(8 + Math.floor(noise('h') * 16)).padStart(2, '0')}:${String(Math.floor(noise('m') * 60)).padStart(2, '0')}`
        if (day === today && time > nowTime) continue

        const origin = noise('o') < LINK_SHARE ? 'links' : 'event'
        // Sin links, todas son ventas del evento; con links y sin "todas las ventas", solo las suyas.
        if (!access.sharesLinks && origin === 'links') continue
        if (access.sharesLinks && !access.canChooseOrigin && origin === 'event') continue

        const amount = pick(source.tickets, noise('t'))
        const isCancelled = noise('c') < CANCELLED_SHARE
        // Una estadía se confirma 48 h después; la reserva de un evento, 48 h después de que termina.
        const isPending = source.pendingUntil ? today <= source.pendingUntil : day >= addDays(today, -CONFIRMATION_DAYS)
        const rate = origin === 'links' ? LINK_RATE : behavior.commissionOnlyOwn ? 0 : EVENT_RATE

        sales.push({
          id,
          code: `SK-${String(100000 + Math.floor(noise('code') * 899999))}`,
          createdAt: `${day}T${time}:00${UTC_OFFSETS[access.country]}`,
          event: source.event,
          venue: source.venue,
          customer: `${pick(INITIALS, noise('n'))}*** ${pick(INITIALS, noise('a'))}.`,
          origin,
          amount,
          commission: isCancelled ? 0 : roundCents(amount * rate),
          commissionStatus: isCancelled ? 'cancelled' : isPending ? 'pending' : 'confirmed',
        })
      }
    }
  }

  // De la más nueva a la más vieja (FR-006).
  return sales.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
}

/**
 * Valida los filtros como lo haría el servidor y devuelve las reservas que los cumplen.
 * @param {import('@/mocks/affiliates').MockAffiliate} affiliate
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} query
 */
function getFilteredSales(affiliate, { dateFrom, dateTo, venueId, eventId, origin, status }) {
  const { access } = affiliate
  const scope = getScope(affiliate)
  const today = getToday(access.country)
  const event = scope.events.find(({ id }) => id === eventId)
  const isInvalid =
    !dateFrom ||
    !dateTo ||
    dateTo < dateFrom ||
    dateTo > today ||
    dateFrom < getOldestStart(dateTo) ||
    (venueId && !scope.venues.some(({ id }) => id === venueId)) ||
    (eventId && (!event || (venueId && event.venueId !== venueId)))
  if (isInvalid) throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })

  // Los filtros que la configuración no permite se ignoran.
  const canFilterOrigin = access.sharesLinks && access.canChooseOrigin
  const canFilterStatus = access.commissionMode !== 'none'

  return buildSales(affiliate, { dateFrom, dateTo }).filter(
    (sale) =>
      (!venueId || sale.venue.id === venueId) &&
      (!eventId || sale.event?.id === eventId) &&
      (!canFilterOrigin || !origin || origin === 'all' || sale.origin === origin) &&
      (!canFilterStatus || !status || status === 'all' || sale.commissionStatus === status),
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
    code: sale.code,
    createdAt: sale.createdAt,
    event: sale.event,
    venue: sale.venue,
    customer: sale.customer,
    origin: showsOrigin ? sale.origin : undefined,
    amount: showsAmount ? sale.amount : undefined,
    commission: showsCommission ? sale.commission : undefined,
    commissionStatus: showsCommission ? sale.commissionStatus : undefined,
  }
}

/**
 * @param {ReturnType<typeof buildSales>} sales
 * @param {ReturnType<typeof getVisibility>} visibility
 */
function getTotals(sales, { showsOrigin, showsAmount, showsCommission }) {
  const valid = sales.filter(({ commissionStatus }) => commissionStatus !== 'cancelled')
  const sum = (items, field) => roundCents(items.reduce((total, item) => total + item[field], 0))
  return {
    reservations: valid.length,
    cancelledReservations: sales.length - valid.length,
    linkReservations: showsOrigin ? valid.filter(({ origin }) => origin === 'links').length : undefined,
    value: showsAmount ? sum(valid, 'amount') : undefined,
    commission: showsCommission ? sum(valid, 'commission') : undefined,
    pendingCommission: showsCommission
      ? sum(
          valid.filter(({ commissionStatus }) => commissionStatus === 'pending'),
          'commission',
        )
      : undefined,
  }
}

/**
 * Una página de reservas con los totales de los filtros (`contracts/api.md`).
 * @param {number} affiliateId
 * @param {import('../schemas/sales.schema').SalesQuery} query
 * @returns {Promise<import('../schemas/sales.schema').SalesPage>}
 */
export async function getAffiliateSales(affiliateId, { page, ...filters }) {
  await simulateLatency()
  const affiliate = getSalesAffiliate(affiliateId)
  const sales = getFilteredSales(affiliate, filters)
  const lastPage = Math.max(1, Math.ceil(sales.length / PAGE_SIZE))
  if (!Number.isInteger(page) || page < 1 || page > lastPage) {
    throw new ApiError({ code: 'VALIDATION_ERROR', status: 422 })
  }
  loadedAffiliates.add(affiliateId)

  const visibility = getVisibility(affiliate.access)
  return parseExact(salesPageSchema, {
    totals: getTotals(sales, visibility),
    sales: sales.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((sale) => toVisibleSale(sale, visibility)),
    page,
    pageSize: PAGE_SIZE,
    totalRows: sales.length,
    updatedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  })
}

/**
 * Venues y eventos del alcance (misma operación que Mi panel, D6).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/sales.schema').SalesScope>}
 */
export async function getSalesScope(affiliateId) {
  await simulateLatency()
  const scope = getScope(getAffiliate(affiliateId))
  return parseExact(salesScopeSchema, {
    venues: scope.venues.map(({ id, name }) => ({ id, name })),
    events: scope.events.map(({ id, name, venueId }) => ({ id, name, venueId })),
  })
}

/** @param {string | number | undefined} value */
function toCsvCell(value) {
  const text = value === undefined ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

const ORIGIN_TEXTS = { links: 'Vía tu link', event: 'Venta del evento' }
const STATUS_TEXTS = { pending: 'Por confirmar', confirmed: 'Confirmada', cancelled: 'Anulada' }

/**
 * CSV con todas las reservas de los filtros, como lo armaría el servidor (D8, `contracts/api.md`).
 * @param {number} affiliateId
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} filters
 * @returns {Promise<Blob>}
 */
export async function getSalesExport(affiliateId, filters) {
  await simulateLatency()
  const affiliate = getSalesAffiliate(affiliateId)
  if (affiliate.behavior.salesExportFails) throw new ApiError({ code: 'NETWORK_ERROR' })

  const { showsOrigin, showsAmount, showsCommission } = getVisibility(affiliate.access)
  const columns = [
    ['Fecha', (sale) => sale.createdAt.slice(0, 16).replace('T', ' ')],
    ['Reserva', (sale) => sale.code],
    ['Evento', (sale) => sale.event?.name],
    ['Venue', (sale) => sale.venue.name],
    ['Cliente', (sale) => sale.customer],
    ...(showsOrigin ? [['Origen', (sale) => ORIGIN_TEXTS[sale.origin]]] : []),
    ...(showsAmount ? [['Monto', (sale) => sale.amount]] : []),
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
