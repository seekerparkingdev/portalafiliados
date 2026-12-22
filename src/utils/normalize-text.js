/**
 * Texto en minúsculas, sin acentos ni espacios en los extremos: "Autódromo" y "AUTODROMO" coinciden.
 * @param {string} text
 */
export const normalizeText = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
