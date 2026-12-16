const STORAGE_KEY = 'seeker-partners:mocks'
const LATENCY_MS = 600

/**
 * Estado que debe sobrevivir a una recarga. Nunca guarda contraseñas, enlaces, RFC ni CLABE.
 * @typedef {Object} MockState
 * @property {Record<string, number>} failedAttempts Fallos seguidos por email.
 * @property {Record<string, number>} lockedUntil Fin del bloqueo por email, en milisegundos.
 * @property {string[]} usedInvitations Identificadores de escenario, no enlaces.
 */

/** @type {MockState} */
const INITIAL_STATE = { failedAttempts: {}, lockedUntil: {}, usedInvitations: [] }

/** @returns {MockState} */
export function readMockState() {
  try {
    return { ...INITIAL_STATE, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
  } catch {
    return INITIAL_STATE
  }
}

/** @param {Partial<MockState>} changes */
export function updateMockState(changes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readMockState(), ...changes }))
}

/** Simula la demora de la red. */
export function simulateLatency() {
  return new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
}
