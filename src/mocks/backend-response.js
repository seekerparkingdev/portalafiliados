import { apiErrorFromResponse } from '@/lib/api-error'

/**
 * Respuesta simulada con la forma del backend, para que `unwrap` la trate igual que a la API real (D31).
 * @template T
 * @param {T} data
 */
export const mockResponse = (data) => ({ data: { status: 'success', data, codigo: null } })

/**
 * Lanza el mismo error que daría la API real ante esa respuesta del backend.
 * @param {number} status
 * @param {unknown} data Texto del error u objeto de errores por campo.
 * @param {number | null} [codigo]
 * @returns {never}
 */
export function mockError(status, data, codigo = null) {
  throw apiErrorFromResponse(status, { status: 'error', data, codigo })
}
