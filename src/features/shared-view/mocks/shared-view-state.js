const STORAGE_KEY = 'seeker-partners:shared-view-mocks'
const MAX_FAILED_ATTEMPTS = 5
const LOCK_MS = 15 * 60_000

/**
 * Intentos por link. Está en `localStorage` para que el bloqueo sobreviva a la recarga; nunca guarda
 * el PIN.
 * @typedef {Object} LinkAttempts
 * @property {number} failedAttempts Fallos seguidos.
 * @property {number} lockedUntil Fin del bloqueo, en milisegundos.
 */

/** @returns {Record<string, LinkAttempts>} */
function readState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
  } catch {
    return {}
  }
}

/**
 * @param {string} link
 * @param {LinkAttempts} attempts
 */
function saveAttempts(link, attempts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readState(), [link]: attempts }))
}

/**
 * Segundos que faltan para que termine el bloqueo; 0 si no hay.
 * @param {string} link
 */
export function getLockSeconds(link) {
  const { lockedUntil = 0 } = readState()[link] ?? {}
  return Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000))
}

/** @param {string} link */
export function registerFailedAttempt(link) {
  const failedAttempts = (readState()[link]?.failedAttempts ?? 0) + 1
  const isLocked = failedAttempts >= MAX_FAILED_ATTEMPTS
  // Al bloquear, la cuenta vuelve a cero para cuando termine.
  saveAttempts(link, {
    failedAttempts: isLocked ? 0 : failedAttempts,
    lockedUntil: isLocked ? Date.now() + LOCK_MS : 0,
  })
}

/** @param {string} link */
export function clearFailedAttempts(link) {
  saveAttempts(link, { failedAttempts: 0, lockedUntil: 0 })
}
