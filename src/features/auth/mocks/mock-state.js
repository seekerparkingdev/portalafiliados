const STORAGE_KEY = 'seeker-partners:mocks'

/**
 * Estado que debe sobrevivir a una recarga. Nunca guarda contraseñas, enlaces, RFC ni CLABE.
 * @typedef {Object} MockState
 * @property {string[]} usedInvitations Identificadores de escenario, no enlaces.
 * @property {Record<string, number>} renewedInvitations Cuándo se pidió una invitación nueva, por escenario.
 */

/** @type {MockState} */
const INITIAL_STATE = { usedInvitations: [], renewedInvitations: {} }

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
