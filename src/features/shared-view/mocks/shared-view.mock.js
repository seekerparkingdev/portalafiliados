import { ApiError } from '@/lib/api-error'
import { mockError, mockResponse } from '@/mocks/backend-response'
import { simulateLatency } from '@/mocks/simulate-latency'
import { clearFailedAttempts, getLockSeconds, registerFailedAttempt } from './shared-view-state'

// Responde como el backend: specs/002-shared-results-view/contracts/api.md

const HOUR_MS = 60 * 60_000
const DEMO_PIN = '482913'
const ACCESS_VALIDITY_MS = 12 * HOUR_MS

const NOT_AVAILABLE = [404, 'La vista no está disponible.', 19005]
const WRONG_PIN = [422, 'El PIN no es correcto.', 19007]
const LOCKED = [429, 'Hubo demasiados intentos. Probá de nuevo en 15 minutos.', 19008]

const OCTOBER = { type: 'current_month', date_from: '2026-10-01', date_to: '2026-10-31' }

/**
 * Fila del desglose con la forma del backend.
 * @param {{ venue?: [number, string], event?: [number, string, string | null], otherEvents?: boolean, sales: number }} row
 */
const row = ({ venue, event, otherEvents = false, sales }) => ({
  venue: venue ? { id: venue[0], name: venue[1] } : null,
  event: event ? { id: event[0], name: event[1], date: event[2] } : null,
  other_events: otherEvents,
  sales,
})

const AUDITORIO = [1, 'Auditorio Nacional']
const AUTODROMO = [2, 'Autódromo H. Rodríguez']

const LIVERPOOL_ROWS = [
  row({ venue: AUDITORIO, event: [101, 'Vibra Liverpool Fest', '2026-11-08 20:00:00'], sales: 201 }),
  row({ venue: AUDITORIO, otherEvents: true, sales: 111 }),
  row({ venue: [3, 'Plaza de Toros México'], sales: 96 }),
  row({ venue: AUTODROMO, event: [102, 'F1 Gran Premio de México', null], sales: 31 }),
]

// Desordenado a propósito, con montos por fila y una fila sin reservas: el orden, el filtro y los
// campos que se muestran los decide la página.
const LONG_ROWS = [
  row({ venue: AUTODROMO, event: [201, 'Corona Capital', '2026-11-14 16:00:00'], sales: 214 }),
  row({ venue: [4, 'Palacio de los Deportes'], otherEvents: true, sales: 98 }),
  row({
    venue: [5, 'Campo Marte y explanada del Auditorio Nacional'],
    event: [
      202,
      'Festival Internacional de Música y Artes Escénicas de la Ciudad de México, edición de aniversario',
      '2026-11-20 12:00:00',
    ],
    sales: 1240,
  }),
  row({ venue: [6, 'Foro Sol'], sales: 176 }),
  row({ venue: [7, 'Teatro Metropólitan'], sales: 64 }),
  row({ venue: AUTODROMO, event: [203, 'Flow Fest', '2026-11-28 15:00:00'], sales: 152 }),
  row({ venue: [8, 'Pepsi Center WTC'], otherEvents: true, sales: 41 }),
  row({ venue: AUDITORIO, otherEvents: true, sales: 133 }),
  row({ venue: [9, 'Expo Santa Fe'], sales: 27 }),
  row({ venue: [10, 'Lunario'], sales: 12 }),
  row({ venue: [3, 'Plaza de Toros México'], sales: 8 }),
  row({ venue: [11, 'Teatro de la Ciudad'], sales: 1 }),
  row({ venue: [12, 'Estadio Azteca'], sales: 19 }),
  // Todas sus ventas se anularon.
  row({ venue: [13, 'Arena Ciudad de México'], sales: 0 }),
].map((venueEventRow) => ({
  ...venueEventRow,
  generated_value: venueEventRow.sales * 800,
  commission: venueEventRow.sales * 64,
}))

const LIVERPOOL_RESULTS = {
  affiliate: { name: 'Liverpool' },
  currency: 'MXN',
  period: OCTOBER,
  kpis: {
    clicks: 12_480,
    registrations: 1104,
    sales: 640,
    generated_value: 512_300,
    average_ticket: 800.47,
  },
  by_venue_event: LIVERPOOL_ROWS,
}

/**
 * Lo que un link no muestra no figura en sus datos, como en el backend.
 * `changesOnRefresh` es lo que le pasa al link después de entregar los resultados por primera vez.
 * @type {Record<string, {
 *   failsWith?: 'not-available' | 'network',
 *   pin?: string,
 *   changesOnRefresh?: 'access-revoked' | 'pin-added' | 'link-revoked',
 *   results?: object,
 * }>}
 */
const LINKS = {
  'demo-publico': { results: LIVERPOOL_RESULTS },
  'demo-sin-valor': {
    results: {
      ...LIVERPOOL_RESULTS,
      period: { type: 'fixed', date_from: '2026-10-01', date_to: '2026-11-15' },
      kpis: { clicks: 12_480, registrations: 1104, sales: 640 },
    },
  },
  'demo-comision': {
    results: {
      affiliate: { name: 'Ocesa' },
      currency: 'MXN',
      period: { type: 'last_30_days', date_from: '2026-11-17', date_to: '2026-12-16' },
      kpis: {
        clicks: 48_210,
        registrations: 5317,
        sales: 2185,
        generated_value: 1_748_000,
        average_ticket: 800,
        commission: 139_840.5,
      },
      by_venue_event: LONG_ROWS,
    },
  },
  'demo-argentina': {
    results: {
      affiliate: { name: 'Movistar Arena' },
      currency: 'ARS',
      period: OCTOBER,
      kpis: {
        clicks: 9340,
        registrations: 1287,
        sales: 415,
        generated_value: 6_225_000,
        average_ticket: 15_000,
      },
      by_venue_event: [
        row({ venue: [21, 'Movistar Arena'], sales: 302 }),
        row({ venue: [22, 'Hipódromo de San Isidro'], event: [301, 'Lollapalooza', null], sales: 113 }),
      ],
    },
  },
  'demo-sin-actividad': {
    results: {
      ...LIVERPOOL_RESULTS,
      kpis: { clicks: 0, registrations: 0, sales: 0, generated_value: 0, average_ticket: 0 },
      by_venue_event: [],
    },
  },
  'demo-pin': { pin: DEMO_PIN, results: LIVERPOOL_RESULTS },
  'demo-pin-ceros': { pin: '004821', results: LIVERPOOL_RESULTS },
  'demo-pin-cambia': { pin: DEMO_PIN, changesOnRefresh: 'access-revoked', results: LIVERPOOL_RESULTS },
  'demo-pasa-a-pin': { pin: DEMO_PIN, changesOnRefresh: 'pin-added', results: LIVERPOOL_RESULTS },
  'demo-se-revoca': { changesOnRefresh: 'link-revoked', results: LIVERPOOL_RESULTS },
  'demo-vencido': { failsWith: 'not-available' },
  'demo-revocado': { failsWith: 'not-available' },
  'demo-pausado': { failsWith: 'not-available' },
  'demo-sin-conexion': { failsWith: 'network' },
}

/** Veces que se entregaron los resultados de cada link desde que se cargó la página. */
const deliveries = new Map()
/** Permisos que dejaron de servir, como al regenerar el PIN. */
const revokedAccess = new Set()
/** Links a los que ya se les regeneró el PIN; pasa una sola vez. */
const regeneratedPins = new Set()

/**
 * Indica si a un link ya le pasó su cambio.
 * @param {string} token
 * @param {'access-revoked' | 'pin-added' | 'link-revoked'} change
 */
const hasChanged = (token, change) =>
  LINKS[token].changesOnRefresh === change && (deliveries.get(token) ?? 0) > 0

/** @param {string} token */
function findLink(token) {
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })

  const link = Object.hasOwn(LINKS, token) ? LINKS[token] : null
  if (link?.failsWith === 'network') throw new ApiError({ code: 'NETWORK_ERROR' })
  if (!link || link.failsWith || hasChanged(token, 'link-revoked')) mockError(...NOT_AVAILABLE)
  return link
}

/** @param {string} token */
function requiresPin(token) {
  const { pin, changesOnRefresh } = LINKS[token]
  return changesOnRefresh === 'pin-added' ? hasChanged(token, 'pin-added') : Boolean(pin)
}

/**
 * El permiso simulado lleva su link y su vencimiento, para que siga sirviendo después de recargar.
 * @param {string} token
 * @param {string} [access]
 */
function isAccessValid(token, access) {
  const [prefix, accessLink, expiresAt] = access?.split(':') ?? []
  return (
    prefix === 'mock-access' &&
    accessLink === token &&
    Number(expiresAt) > Date.now() &&
    !revokedAccess.has(access)
  )
}

/**
 * AAAA-MM-DD HH:MM:SS, sin zona horaria, como el backend.
 * @param {number} time
 */
function toBackendDateTime(time) {
  const date = new Date(time)
  const pad = (value) => String(value).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

/**
 * `GET vistas-compartidas/{token}`. Los clicks suben en 1 en cada entrega, para ver la actualización.
 * @param {{ token: string, access?: string }} request
 */
export async function getSharedView({ token, access }) {
  await simulateLatency()

  const { results } = findLink(token)
  const previousDeliveries = deliveries.get(token) ?? 0

  if (requiresPin(token)) {
    // demo-pin-cambia: el PIN se regenera después de la primera entrega.
    if (hasChanged(token, 'access-revoked') && !regeneratedPins.has(token) && access) {
      regeneratedPins.add(token)
      revokedAccess.add(access)
    }
    if (!isAccessValid(token, access)) mockError(401, { affiliate: results.affiliate }, 19006)
  }

  deliveries.set(token, previousDeliveries + 1)
  const { kpis } = results
  return mockResponse({
    ...results,
    updated_at: toBackendDateTime(Date.now()),
    kpis: { ...kpis, clicks: kpis.clicks > 0 ? kpis.clicks + previousDeliveries : 0 },
  })
}

/**
 * `POST vistas-compartidas/{token}/desbloquear`. El quinto fallo seguido bloquea el link 15 minutos;
 * los intentos durante el bloqueo no lo alargan.
 * @param {{ token: string, pin: string }} request
 */
export async function verifyPin({ token, pin }) {
  await simulateLatency()

  const link = findLink(token)
  if (!requiresPin(token)) return mockResponse({ access: null, expires_at: null })
  if (getLockSeconds(token) > 0) mockError(...LOCKED)

  if (pin === link.pin) {
    clearFailedAttempts(token)
    const expiresAt = Date.now() + ACCESS_VALIDITY_MS
    return mockResponse({
      access: `mock-access:${token}:${expiresAt}`,
      expires_at: toBackendDateTime(expiresAt),
    })
  }

  registerFailedAttempt(token)
  if (getLockSeconds(token) > 0) mockError(...LOCKED)
  mockError(...WRONG_PIN)
}
