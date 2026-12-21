/** Error único que reciben los hooks y las pantallas, venga de la API o de un mock. */
export class ApiError extends Error {
  /**
   * @param {{
   *   code: string,
   *   status?: number,
   *   retryAfterSeconds?: number,
   *   codigo?: number | null,
   *   fieldErrors?: Record<string, string[]> | null,
   *   backendMessage?: string | null,
   *   data?: Record<string, unknown> | null,
   * }} details
   */
  constructor({
    code,
    status,
    retryAfterSeconds,
    codigo = null,
    fieldErrors = null,
    backendMessage = null,
    data = null,
  }) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
    // Código numérico del backend (App\Helpers\Codes): los mensajes se eligen por estado y codigo.
    this.codigo = codigo
    // Errores por campo de un 422: { campo: [mensajes] }.
    this.fieldErrors = fieldErrors
    // Texto del backend: no se muestra, salvo el caso de contraseña igual a la actual (D30).
    this.backendMessage = backendMessage
    // Datos de un error que no son errores por campo, p. ej. el nombre del afiliado cuando falta el PIN.
    this.data = data
  }
}

/**
 * Código interno de una respuesta del backend: el `codigo` como texto, `VALIDATION_ERROR` en un 422 sin
 * `codigo` y `UNKNOWN_ERROR` en el resto. Las respuestas simuladas antiguas traen `code` y se respeta.
 * @param {number} status
 * @param {any} body
 */
function codeFromResponse(status, body) {
  if (typeof body?.code === 'string') return body.code
  if (body?.codigo != null) return String(body.codigo)
  if (status === 422) return 'VALIDATION_ERROR'
  return 'UNKNOWN_ERROR'
}

/**
 * Arma el ApiError que corresponde a una respuesta del backend (también la usan los mocks).
 * @param {number} status
 * @param {any} body `{ status, data, codigo }`
 * @returns {ApiError}
 */
export function apiErrorFromResponse(status, body) {
  const data = body?.data
  const isObject = data && typeof data === 'object' && !Array.isArray(data)
  return new ApiError({
    code: codeFromResponse(status, body),
    status,
    retryAfterSeconds: body?.retryAfterSeconds,
    codigo: typeof body?.codigo === 'number' ? body.codigo : null,
    fieldErrors: status === 422 && isObject ? data : null,
    backendMessage: typeof data === 'string' ? data : null,
    data: status !== 422 && isObject ? data : null,
  })
}

/**
 * Convierte cualquier error en ApiError.
 * @param {unknown} error
 * @returns {ApiError}
 */
export function toApiError(error) {
  if (error instanceof ApiError) return error

  const response = error?.response
  if (response) return apiErrorFromResponse(response.status, response.data)

  // Axios marca con isAxiosError los pedidos que no obtuvieron respuesta.
  return new ApiError({ code: error?.isAxiosError ? 'NETWORK_ERROR' : 'UNKNOWN_ERROR' })
}
