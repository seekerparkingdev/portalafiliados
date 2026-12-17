/**
 * Rutas de los campos que el esquema descartó.
 * @param {unknown} sent
 * @param {unknown} parsed
 * @param {string} path
 * @returns {string[]}
 */
function findExtraFields(sent, parsed, path = '') {
  if (sent === null || typeof sent !== 'object') return []
  return Object.entries(sent).flatMap(([key, value]) => {
    const fieldPath = path ? `${path}.${key}` : key
    return key in parsed ? findExtraFields(value, parsed[key], fieldPath) : [fieldPath]
  })
}

/**
 * Valida la respuesta de un mock. A diferencia de `schema.parse`, un campo no previsto es un error:
 * así se nota si un mock envía algo que el contrato prohíbe.
 * @template {import('zod').ZodType} S
 * @param {S} schema
 * @param {unknown} response
 * @returns {import('zod').infer<S>}
 */
export function parseExact(schema, response) {
  // Igual que en la red: los campos sin valor no viajan.
  const sent = JSON.parse(JSON.stringify(response))
  const parsed = schema.parse(sent)
  const extraFields = findExtraFields(sent, parsed)
  if (extraFields.length > 0) throw new Error(`Campos no previstos: ${extraFields.join(', ')}`)
  return parsed
}
