// Afiliados simulados. Solo lo importan archivos de mocks: los de `auth` (configuración), `dashboard`
// (cifras), `links`, `events` y `sales` deben coincidir. Casos en el quickstart.md de las specs 003 a 006.

/**
 * @typedef {Object} MockAffiliate
 * @property {string} affiliateId
 * @property {string} affiliateName
 * @property {Object} access Configuración que define Seeker.
 * @property {MockBehavior} behavior
 */

/**
 * @typedef {Object} MockBehavior
 * @property {boolean} [accessFails] Falla la configuración.
 * @property {boolean} [losesAccess] La persona deja de pertenecer en la segunda consulta.
 * @property {boolean} [dashboardFails] Falla el panel.
 * @property {boolean} [linksFail] Falla la lista de Mis links.
 * @property {boolean} [eventsFail] Falla Resumen de eventos.
 * @property {boolean} [salesFail] Falla Ventas.
 * @property {boolean} [salesExportFails] Falla la descarga del CSV de Ventas.
 * @property {boolean} [commissionOnlyOwn] Ve todas las ventas del evento pero solo cobra por las suyas.
 * @property {boolean} [includesServiceCharge] Sus montos incluyen service charge.
 * @property {boolean} [onlyFinishedEvents] Todos sus eventos ya terminaron.
 * @property {boolean} [noLinks] Comparte links pero Seeker todavía no le asignó ninguno.
 * @property {boolean} [failsAfterFirst] El panel falla después de la primera consulta.
 * @property {boolean} [neverSold]
 * @property {'short' | 'long' | 'empty'} [scope] Cantidad de venues y eventos.
 * @property {number} [collectedThisYear]
 */

const FULL_ACCESS = {
  country: 'mx',
  currency: 'MXN',
  sharesLinks: true,
  isPaused: false,
  sections: { links: true, payments: true, events: true, sales: true },
  commissionMode: 'amount_and_value',
  canChooseOrigin: true,
}

const NO_LINKS = {
  sharesLinks: false,
  sections: { links: false, payments: true, events: true, sales: true },
  canChooseOrigin: false,
}

/**
 * @param {string} affiliateId
 * @param {string} affiliateName
 * @param {Object} [access] Diferencias con la configuración completa.
 * @param {MockBehavior} [behavior]
 * @returns {MockAffiliate}
 */
const createAffiliate = (affiliateId, affiliateName, access = {}, behavior = {}) => ({
  affiliateId,
  affiliateName,
  access: { ...FULL_ACCESS, ...access },
  behavior,
})

const OCESA = createAffiliate('ocesa', 'Ocesa')

/** Los de la cuenta panel@seeker.test. */
const PANEL_AFFILIATES = [
  createAffiliate('liverpool', 'Liverpool'),
  createAffiliate(
    'solo-comision',
    'Solo comisión',
    { commissionMode: 'amount' },
    { collectedThisYear: 118_400 },
  ),
  createAffiliate('sin-comision', 'Sin comisión', { commissionMode: 'none' }),
  createAffiliate('sin-links', 'Sin links', NO_LINKS),
  createAffiliate('solo-mis-ventas', 'Solo mis ventas', { canChooseOrigin: false }),
  createAffiliate('sin-ventas', 'Sin ventas', {}, { neverSold: true }),
  createAffiliate('sin-ventas-ni-links', 'Sin ventas ni links', NO_LINKS, { neverSold: true }),
  createAffiliate(
    'secciones-apagadas',
    'Secciones apagadas',
    { sections: { links: false, payments: false, events: false, sales: false } },
    { scope: 'long' },
  ),
  createAffiliate('listas-largas', 'Listas largas', {}, { scope: 'long' }),
  createAffiliate('en-pausa', 'En pausa', { isPaused: true }),
  createAffiliate('en-pausa-sin-comision', 'En pausa sin comisión', {
    isPaused: true,
    commissionMode: 'none',
  }),
  createAffiliate('argentina', 'Argentina', { country: 'ar', currency: 'ARS' }),
  createAffiliate('sin-alcance', 'Sin alcance', {}, { scope: 'empty', neverSold: true }),
  createAffiliate('sin-links-asignados', 'Sin links asignados', {}, {
    scope: 'empty',
    neverSold: true,
    noLinks: true,
  }),
  createAffiliate('sin-conexion', 'Sin conexión', {}, {
    dashboardFails: true,
    linksFail: true,
    eventsFail: true,
    salesFail: true,
  }),
  createAffiliate('con-service-charge', 'Con service charge', {}, { includesServiceCharge: true }),
  createAffiliate('sin-eventos-proximos', 'Sin eventos próximos', {}, {
    scope: 'long',
    onlyFinishedEvents: true,
  }),
  createAffiliate('eventos-apagados', 'Eventos apagados', {
    sections: { links: true, payments: true, events: false, sales: true },
  }),
  createAffiliate('sin-detalle-por-reserva', 'Sin detalle por reserva', {
    sections: { links: true, payments: true, events: true, sales: false },
  }),
  createAffiliate('comision-solo-propias', 'Comisión solo por sus ventas', {}, { commissionOnlyOwn: true }),
  createAffiliate('falla-la-descarga', 'Falla la descarga', {}, { salesExportFails: true }),
  createAffiliate('falla-al-filtrar', 'Falla al filtrar', {}, { failsAfterFirst: true }),
  createAffiliate('configuracion-con-error', 'Configuración con error', {}, { accessFails: true }),
  createAffiliate('acceso-quitado', 'Acceso quitado', {}, { losesAccess: true }),
]

const AFFILIATES = [OCESA, ...PANEL_AFFILIATES]

/** @param {string} affiliateId */
export const findMockAffiliate = (affiliateId) =>
  AFFILIATES.find((affiliate) => affiliate.affiliateId === affiliateId)

/**
 * Pertenencia de una persona a un afiliado simulado.
 * @param {string} affiliateId
 * @param {'admin' | 'finance' | 'viewer'} role
 */
export function createMockMembership(affiliateId, role) {
  const { affiliateName } = findMockAffiliate(affiliateId)
  return { affiliateId, affiliateName, role }
}

export const PANEL_AFFILIATE_IDS = PANEL_AFFILIATES.map(({ affiliateId }) => affiliateId)
