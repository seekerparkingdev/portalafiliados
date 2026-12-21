/**
 * Primer nombre de la persona; si el backend no lo tiene, lo que está antes de la @ del email.
 * @param {import('../schemas/auth.schema').SessionUser} user
 */
const getFirstName = (user) => user.first_name?.trim().split(/\s+/)[0] || user.email.split('@')[0]

/**
 * Nombre de un perfil: primer nombre de la persona y afiliado ("Ana · Ocesa").
 * @param {import('../schemas/auth.schema').SessionUser} user
 * @param {string} affiliateName
 */
export const getProfileName = (user, affiliateName) => `${getFirstName(user)} · ${affiliateName}`

/**
 * Iniciales del nombre y del apellido ("Ana Torres" → "AT").
 * @param {import('../schemas/auth.schema').SessionUser} user
 */
export const getInitials = (user) =>
  [getFirstName(user), user.last_name?.trim()]
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
