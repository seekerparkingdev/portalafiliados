// Venues y eventos simulados (catálogo compartido, Constitución VI). Los usan los mocks de Mi panel y de
// Mis links, para que los links de las dos pantallas sean los mismos (spec 004 D10).

// `startsIn` y `days` son días desde hoy, para que siempre haya eventos próximos y terminados.
const SHORT_SCOPE = {
  venues: [
    { id: 'auditorio', name: 'Auditorio Nacional', weight: 0.9 },
    { id: 'plaza-toros', name: 'Plaza de Toros México', weight: 0.3 },
    { id: 'autodromo', name: 'Autódromo H. Rodríguez', weight: 0.2 },
  ],
  events: [
    { id: 'vibra', name: 'Vibra Liverpool Fest', venueId: 'auditorio', weight: 1.6, startsIn: 24, days: 1 },
    { id: 'f1', name: 'F1 Gran Premio de México', venueId: 'autodromo', weight: 0.7, startsIn: 9, days: 3 },
    // Sin fecha: es una temporada.
    { id: 'temporada', name: 'Temporada Grande 2026', venueId: 'plaza-toros', weight: 0.8 },
  ],
}

const LONG_SCOPE = {
  venues: [
    ...SHORT_SCOPE.venues,
    { id: 'palacio', name: 'Palacio de los Deportes', weight: 0.5 },
    { id: 'foro-sol', name: 'Estadio GNP Seguros', weight: 0.6 },
    {
      id: 'centro',
      name: 'Centro de Convenciones y Exposiciones Internacionales de la Ciudad de México',
      weight: 0.4,
    },
    { id: 'teatro', name: 'Teatro Metropólitan', weight: 0, hasLink: false },
  ],
  events: [
    ...SHORT_SCOPE.events,
    { id: 'nuevo', name: 'Festival de Primavera', venueId: 'foro-sol', weight: 0, startsIn: 80, days: 2 },
    {
      id: 'expo',
      name: 'Exposición Internacional de Arte, Diseño y Arquitectura Contemporánea de América Latina',
      venueId: 'centro',
      weight: 0.5,
      startsIn: -1,
      days: 5,
    },
    { id: 'sin-link', name: 'Noche de Jazz', venueId: 'teatro', weight: 0.2, startsIn: 15, days: 1, hasLink: false },
    { id: 'terminado', name: 'Gira de Otoño', venueId: 'palacio', weight: 3, startsIn: -2, days: 1 },
    { id: 'terminado-2', name: 'Copa Universitaria', venueId: 'palacio', weight: 0.9, startsIn: -20, days: 4 },
  ],
}

export const SCOPES = { short: SHORT_SCOPE, long: LONG_SCOPE, empty: { venues: [], events: [] } }

/**
 * Link principal del afiliado: lleva a todos sus venues.
 * @param {string} affiliateKey Clave del afiliado simulado (`ocesa`), no su id.
 */
export const getMainLinkUrl = (affiliateKey) => `https://skr.link/${affiliateKey}`

/**
 * Link de un venue o evento del alcance.
 * @param {string} affiliateKey Clave del afiliado simulado (`ocesa`), no su id.
 * @param {string} id
 */
export const getScopeLinkUrl = (affiliateKey, id) => `https://skr.link/${affiliateKey}-${id}`

/** Cada cuántos de los eventos terminados ninguno de sus estacionamientos participa. */
const NO_PARKINGS_EVERY = 4
const DAYS_BETWEEN_PAST_EVENTS = 20

/**
 * Eventos terminados además de los del catálogo ("Muchos eventos"), uno cada 20 días hacia atrás.
 * @param {string[]} venueIds
 * @param {number} [count]
 */
export const getPastEvents = (venueIds, count = 0) =>
  Array.from({ length: count }, (_, index) => ({
    id: `pasado-${index + 1}`,
    name: `Función ${index + 1}`,
    venueId: venueIds[index % venueIds.length],
    weight: 0.4,
    startsIn: -DAYS_BETWEEN_PAST_EVENTS * (index + 1),
    days: 1,
    hasNoParkings: index % NO_PARKINGS_EVERY === 0,
  }))
