/**
 * Nombre de un perfil: primer nombre de la persona y afiliado ("Ana · Ocesa").
 * @param {string} userName
 * @param {string} affiliateName
 */
export const getProfileName = (userName, affiliateName) =>
  `${userName.trim().split(/\s+/)[0]} · ${affiliateName}`

/**
 * Iniciales de las dos primeras palabras del nombre ("Ana Torres" → "AT").
 * @param {string} userName
 */
export const getInitials = (userName) =>
  userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
