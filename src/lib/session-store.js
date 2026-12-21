import { create } from "zustand";

const STORAGE_KEY = "seeker-partners:session";

/**
 * @typedef {Object} Session
 * @property {string | null} token
 * @property {boolean} remember Define si la sesión sobrevive al cierre del navegador.
 * @property {number | null} selectedAffiliateId Id numérico del afiliado (el del backend).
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
    // La de esta pestaña va primero: puede haber otra recordada, de otra persona.
    const saved =
      sessionStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(STORAGE_KEY);
    if (!saved) return EMPTY_SESSION;
    const session = { ...EMPTY_SESSION, ...JSON.parse(saved) };
    // Un afiliado guardado con el formato anterior (texto) se descarta: se vuelve a elegir.
    if (!Number.isInteger(session.selectedAffiliateId)) session.selectedAffiliateId = null;
    return session;
  } catch {
    return EMPTY_SESSION;
  }
}

/** @param {Session} session */
function writeSession(session) {
  try {
    const storage = session.remember ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento disponible, la sesión dura lo que dure la página.
  }
}

function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin almacenamiento disponible no hay nada que borrar.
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
    /** @param {{ token: string, remember?: boolean, selectedAffiliateId?: number | null }} session */
    startSession: ({ token, remember = false, selectedAffiliateId = null }) => {
      clearStoredSession();
      save({ token, remember, selectedAffiliateId });
    },
    /** @param {number | null} selectedAffiliateId */
    selectAffiliate: (selectedAffiliateId) => {
      const { token, remember } = get();
      save({ token, remember, selectedAffiliateId });
    },
    endSession: () => {
      clearStoredSession();
      set(EMPTY_SESSION);
    },
  };
});

/**
 * Sigue los cambios de la sesión recordada hechos en otra pestaña, para no volver a guardar una
 * sesión cerrada. Las sesiones sin "Recordarme" son de una sola pestaña y no cambian.
 * @param {() => void} onSessionChange Se llama después de cambiar de persona o cerrar la sesión.
 */
export function followSessionFromOtherTabs(onSessionChange) {
  window.addEventListener("storage", ({ key, storageArea }) => {
    // `key` es nulo cuando se borra todo el almacenamiento.
    if (storageArea !== localStorage || (key && key !== STORAGE_KEY)) return;

    const { token, remember } = useSessionStore.getState();
    if (!token || !remember) return;

    const session = readSession();
    // Con la misma sesión, cada pestaña conserva su afiliado.
    if (session.token === token) return;

    useSessionStore.setState(session);
    onSessionChange();
  });
}
