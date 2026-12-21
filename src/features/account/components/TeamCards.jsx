import { MemberActions, MemberRole } from './MemberActions'
import { MemberStatusLabel } from './MemberStatusLabel'

/**
 * El equipo como tarjetas, debajo de 768 px: nombre y estado; email; rol; acciones (A13, FR-026).
 * @param {{
 *   members: import('../schemas/account.schema').TeamMember[],
 *   actions: import('./MemberActions').TeamActions,
 * }} props
 */
export function TeamCards({ members, actions }) {
  return (
    <ul aria-label="Usuarios de tu equipo" className="flex flex-col gap-3 md:hidden">
      {members.map((member) => (
        <li key={member.id} className="flex flex-col gap-2 rounded-card border border-line p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 font-semibold wrap-anywhere">
              {member.name}
              {member.isCurrentUser && <span className="font-normal text-ink-muted"> (vos)</span>}
            </p>
            <MemberStatusLabel status={member.status} />
          </div>
          <p className="wrap-anywhere text-ink-label">{member.email}</p>
          <MemberRole member={member} actions={actions} isFullWidth />
          <MemberActions member={member} actions={actions} />
        </li>
      ))}
    </ul>
  )
}
