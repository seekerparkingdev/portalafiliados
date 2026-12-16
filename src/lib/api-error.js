/** Error único que reciben los hooks y las pantallas, venga de la API o de un mock. */
export class ApiError extends Error {
  /**
   * @param {{ code: string, status?: number, retryAfterSeconds?: number }} details
   */
  constructor({ code, status, retryAfterSeconds }) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

/**
 * Convierte cualquier error en ApiError.
 * @param {unknown} error
 * @returns {ApiError}
 */
export function toApiError(error) {
  if (error instanceof ApiError) return error

  const response = error?.response
  if (response) {
    return new ApiError({
      code: response.data?.code ?? 'UNKNOWN_ERROR',
      status: response.status,
      retryAfterSeconds: response.data?.retryAfterSeconds,
    })
  }

  // Axios marca con isAxiosError los pedidos que no obtuvieron respuesta.
  return new ApiError({ code: error?.isAxiosError ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR' })
}
