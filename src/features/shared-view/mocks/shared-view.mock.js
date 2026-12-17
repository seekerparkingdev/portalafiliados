import { ApiError } from '@/lib/api-error'
import { simulateLatency } from '@/mocks/simulate-latency'
import {
  sharedAccessSchema,
  sharedResultsSchema,
  sharedViewSchema,
} from '../schemas/shared-view.schema'
import { clearFailedAttempts, getLockSeconds, registerFailedAttempt } from './shared-view-state'

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS

const DEMO_PIN = '482913'
const ACCESS_VALIDITY_MS = 12 * HOUR_MS
const UNAVAILABLE = { code: 'SHARED_VIEW_UNAVAILABLE', status: 404 }

const LIVERPOOL = { affiliateName: 'Liverpool', country: 'mx', currency: 'MXN' }
const OCTOBER = { type: 'current_month', from: '2026-10-01', to: '2026-10-31' }

const LIVERPOOL_BREAKDOWN = [
  {
    id: 'vibra-liverpool-fest',
    name: 'Vibra Liverpool Fest',
    detail: 'Auditorio Nacional · 8 nov',
    reservations: 201,
  },
  {
    id: 'auditorio-nacional',
    name: 'Auditorio Nacional',
    detail: 'Otros eventos',
    reservations: 111,
  },
  { id: 'plaza-de-toros', name: 'Plaza de Toros México', detail: 'Venue', reservations: 96 },
  {
    id: 'f1-mexico',
    name: 'F1 Gran Premio de México',
    detail: 'Autódromo H. Rodríguez',
    reservations: 31,
  },
]

// Desordenado a propósito: el orden lo pone la página.
const LONG_BREAKDOWN = [
  { id: 'e-01', name: 'Corona Capital', detail: 'Autódromo H. Rodríguez · 14 nov', reservations: 214 },
  { id: 'e-02', name: 'Palacio de los Deportes', detail: 'Otros eventos', reservations: 98 },
  {
    id: 'e-03',
    name: 'Festival Internacional de Música y Artes Escénicas de la Ciudad de México, edición de aniversario',
    detail: 'Campo Marte y explanada del Auditorio Nacional · 20 al 23 nov',
    reservations: 1240,
  },
  { id: 'e-04', name: 'Foro Sol', detail: 'Venue', reservations: 176 },
  { id: 'e-05', name: 'Teatro Metropólitan', detail: 'Venue', reservations: 64 },
  { id: 'e-06', name: 'Flow Fest', detail: 'Autódromo H. Rodríguez · 28 nov', reservations: 152 },
  { id: 'e-07', name: 'Pepsi Center WTC', detail: 'Otros eventos', reservations: 41 },
  { id: 'e-08', name: 'Auditorio Nacional', detail: 'Otros eventos', reservations: 133 },
  { id: 'e-09', name: 'Expo Santa Fe', detail: 'Venue', reservations: 27 },
  { id: 'e-10', name: 'Lunario', detail: 'Venue', reservations: 12 },
  { id: 'e-11', name: 'Plaza de Toros México', detail: 'Venue', reservations: 8 },
  { id: 'e-12', name: 'Teatro de la Ciudad', detail: 'Venue', reservations: 1 },
  { id: 'e-13', name: 'Estadio Azteca', detail: 'Venue', reservations: 19 },
]

const LIVERPOOL_RESULTS = {
  ...LIVERPOOL,
  period: OCTOBER,
  totals: { clicks: 12_480, registeredPeople: 1104, reservations: 640, generatedValue: 512_300 },
  breakdown: LIVERPOOL_BREAKDOWN,
}

/**
 * `updatedAgoMs` es la antigüedad de las cifras. Lo que un link no muestra no figura en sus datos.
 * `changesOnRefresh` es lo que le pasa al link en la primera actualización de los resultados.
 * @type {Record<string, {
 *   failsWith?: { code: string, status?: number },
 *   pin?: string,
 *   changesOnRefresh?: 'access-revoked' | 'pin-added' | 'link-revoked',
 *   updatedAgoMs?: number,
 *   results?: Omit<import('../schemas/shared-view.schema').SharedResults, 'updatedAt'>,
 * }>}
 */
const LINKS = {
  'demo-publico': {
    updatedAgoMs: 5 * MINUTE_MS,
    results: LIVERPOOL_RESULTS,
  },
  'demo-sin-valor': {
    updatedAgoMs: 3 * HOUR_MS,
    results: {
      ...LIVERPOOL,
      period: { type: 'fixed_range', from: '2026-10-01', to: '2026-11-15' },
      totals: { clicks: 12_480, registeredPeople: 1104, reservations: 640 },
      breakdown: LIVERPOOL_BREAKDOWN,
    },
  },
  'demo-comision': {
    updatedAgoMs: 0,
    results: {
      affiliateName: 'Ocesa',
      country: 'mx',
      currency: 'MXN',
      period: { type: 'last_30_days', from: '2026-11-17', to: '2026-12-16' },
      totals: {
        clicks: 48_210,
        registeredPeople: 5317,
        reservations: 2185,
        generatedValue: 1_748_000,
        commission: { confirmed: 139_840.5, pending: 20_855 },
      },
      breakdown: LONG_BREAKDOWN,
    },
  },
  'demo-argentina': {
    updatedAgoMs: 2 * DAY_MS,
    results: {
      affiliateName: 'Movistar Arena',
      country: 'ar',
      currency: 'ARS',
      period: OCTOBER,
      totals: {
        clicks: 9340,
        registeredPeople: 1287,
        reservations: 415,
        generatedValue: 6_225_000,
      },
      breakdown: [
        { id: 'arena', name: 'Movistar Arena', detail: 'Venue', reservations: 302 },
        { id: 'lolla', name: 'Lollapalooza', detail: 'Hipódromo de San Isidro', reservations: 113 },
      ],
    },
  },
  'demo-sin-actividad': {
    updatedAgoMs: 5 * MINUTE_MS,
    results: {
      ...LIVERPOOL,
      period: OCTOBER,
      totals: { clicks: 0, registeredPeople: 0, reservations: 0, generatedValue: 0 },
      breakdown: [],
    },
  },
  'demo-pin': { pin: DEMO_PIN, updatedAgoMs: 5 * MINUTE_MS, results: LIVERPOOL_RESULTS },
  'demo-pin-ceros': { pin: '004821', updatedAgoMs: 5 * MINUTE_MS, results: LIVERPOOL_RESULTS },
  'demo-pin-cambia': {
    pin: DEMO_PIN,
    changesOnRefresh: 'access-revoked',
    updatedAgoMs: 5 * MINUTE_MS,
    results: LIVERPOOL_RESULTS,
  },
  'demo-pasa-a-pin': {
    pin: DEMO_PIN,
    changesOnRefresh: 'pin-added',
    updatedAgoMs: 5 * MINUTE_MS,
    results: LIVERPOOL_RESULTS,
  },
  'demo-se-revoca': {
    changesOnRefresh: 'link-revoked',
    updatedAgoMs: 5 * MINUTE_MS,
    results: LIVERPOOL_RESULTS,
  },
  'demo-vencido': { failsWith: UNAVAILABLE },
  'demo-revocado': { failsWith: UNAVAILABLE },
  'demo-sin-conexion': { failsWith: { code: 'NETWORK_ERROR' } },
}

/** Veces que se pidieron los resultados de cada link desde que se cargó la página. */
const resultsRequests = new Map()
/** Permisos que dejaron de servir. */
const revokedAccess = new Set()

const createPinRequiredError = () => new ApiError({ code: 'PIN_REQUIRED', status: 403 })

/**
 * Indica si a un link ya le pasó su cambio de la primera actualización.
 * @param {string} token
 * @param {'pin-added' | 'link-revoked'} change
 */
const hasChanged = (token, change) =>
  LINKS[token].changesOnRefresh === change && (resultsRequests.get(token) ?? 0) > 1

/** @param {string} token */
function findLink(token) {
  if (!navigator.onLine) throw new ApiError({ code: 'NETWORK_ERROR' })

  const link = Object.hasOwn(LINKS, token) ? LINKS[token] : null
  if (!link || hasChanged(token, 'link-revoked')) throw new ApiError(UNAVAILABLE)
  if (link.failsWith) throw new ApiError(link.failsWith)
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
 * @param {string} [accessToken]
 */
function isAccessValid(token, accessToken) {
  const [prefix, accessLink, expiresAt] = accessToken?.split(':') ?? []
  return (
    prefix === 'mock-access' &&
    accessLink === token &&
    Number(expiresAt) > Date.now() &&
    !revokedAccess.has(accessToken)
  )
}

/**
 * @param {string} token
 * @returns {Promise<import('../schemas/shared-view.schema').SharedView>}
 */
export async function getSharedView(token) {
  await simulateLatency()

  const { results } = findLink(token)
  return sharedViewSchema.parse({
    affiliateName: results.affiliateName,
    requiresPin: requiresPin(token),
  })
}

/**
 * El quinto fallo seguido bloquea el link 15 minutos. Los intentos durante el bloqueo no lo alargan.
 * @param {{ token: string, pin: string }} request
 * @returns {Promise<import('../schemas/shared-view.schema').SharedAccess>}
 */
export async function verifyPin({ token, pin }) {
  await simulateLatency()

  const link = findLink(token)
  if (getLockSeconds(token) === 0) {
    if (pin === link.pin) {
      clearFailedAttempts(token)
      const expiresAt = Date.now() + ACCESS_VALIDITY_MS
      return sharedAccessSchema.parse({
        accessToken: `mock-access:${token}:${expiresAt}`,
        expiresAt: new Date(expiresAt).toISOString(),
      })
    }
    registerFailedAttempt(token)
  }

  const retryAfterSeconds = getLockSeconds(token)
  if (retryAfterSeconds > 0) {
    throw new ApiError({ code: 'PIN_LOCKED', status: 429, retryAfterSeconds })
  }
  throw new ApiError({ code: 'PIN_INVALID', status: 403 })
}

/**
 * Los clicks suben en 1 en cada actualización, para poder verla.
 * @param {{ token: string, accessToken?: string }} request
 * @returns {Promise<import('../schemas/shared-view.schema').SharedResults>}
 */
export async function getSharedResults({ token, accessToken }) {
  await simulateLatency()

  const { results, updatedAgoMs, changesOnRefresh } = findLink(token)
  const previousRequests = resultsRequests.get(token) ?? 0
  resultsRequests.set(token, previousRequests + 1)

  if (hasChanged(token, 'link-revoked')) throw new ApiError(UNAVAILABLE)
  if (changesOnRefresh === 'access-revoked' && previousRequests === 1) {
    revokedAccess.add(accessToken)
  }
  if (requiresPin(token) && !isAccessValid(token, accessToken)) throw createPinRequiredError()

  const { totals } = results
  const hasActivity = totals.clicks > 0
  return sharedResultsSchema.parse({
    ...results,
    totals: { ...totals, clicks: hasActivity ? totals.clicks + previousRequests : 0 },
    updatedAt: new Date(Date.now() - updatedAgoMs).toISOString(),
  })
}
