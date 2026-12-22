import { MEMBER_STATUSES } from '../schemas/account.schema'

/**
 * Persona del equipo como la muestra la pantalla, con "(vos)" para la de la sesión (FR-013).
 * @param {import('../schemas/account.schema').TeamRow} row
 * @param {number} [currentUserId]
 * @returns {import('../schemas/account.schema').TeamMember}
 */
export function toTeamMember({ id, user, role, status }, currentUserId) {
  const name = [user.first_name, user.last_name].filter(Boolean).join(' ')
  return { id, name: name || user.email, email: user.email, role, status, isCurrentUser: user.id === currentUserId }
}

/**
 * El equipo con el orden de la tabla: quien usa el portal primero; después activos, pendientes, vencidos y
 * desactivados; cada grupo por nombre (FR-014). El backend lo entrega por rol.
 * @param {import('../schemas/account.schema').TeamRow[]} rows
 * @param {number} currentUserId
 */
export const toTeam = (rows, currentUserId) =>
  rows
    .map((row) => toTeamMember(row, currentUserId))
    .sort(
      (a, b) =>
        Number(b.isCurrentUser) - Number(a.isCurrentUser) ||
        MEMBER_STATUSES.indexOf(a.status) - MEMBER_STATUSES.indexOf(b.status) ||
        a.name.localeCompare(b.name, 'es'),
    )
