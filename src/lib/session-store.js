import { create } from "zustand";

const STORAGE_KEY = "seeker-partners:session";

/**
 * @typedef {Object} Session
 * @property {string | null} token
 * @property {boolean} remember Define si la sesión sobrevive al cierre del navegador.
 * @property {string | null} selectedAffiliateId
 */

/** @type {Session} */
const EMPTY_SESSION = {
  token: null,
  remember: false,
  selectedAffiliateId: null,
};

/** @returns {Session} */
function readSession() {
  try {
    const saved =
      localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
    return saved ? { ...EMPTY_SESSION, ...JSON.parse(saved) } : EMPTY_SESSION;
  } catch {
    return EMPTY_SESSION;
  }
}

/** @param {Session} session */
function writeSession(session) {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
    if (!session.token) return;
    const storage = session.remember ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible, la sesión dura lo que dure la página.
  }
}

/** Sesión compartida por toda la app. Los datos del usuario viven en TanStack Query. */
export const useSessionStore = create((set, get) => {
  /** @param {Session} session */
  const save = (session) => {
    writeSession(session);
    set(session);
  };

  return {
    ...readSession(),
    /** @param {{ token: string, remember?: boolean, selectedAffiliateId?: string | null }} session */
    startSession: ({ token, remember = false, selectedAffiliateId = null }) =>
      save({ token, remember, selectedAffiliateId }),
    /** @param {string | null} selectedAffiliateId */
    selectAffiliate: (selectedAffiliateId) => {
      const { token, remember } = get();
      save({ token, remember, selectedAffiliateId });
    },
    endSession: () => save(EMPTY_SESSION),
  };
});
