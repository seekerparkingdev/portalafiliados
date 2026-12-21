import { MemberActions, MemberRole } from './MemberActions'
import { MemberStatusLabel } from './MemberStatusLabel'

/**
 * Si el email no entra, pasa de línea antes de la arroba y no en cualquier letra.
 * @param {{ value: string }} props
 */
function Email({ value }) {
  const at = value.indexOf('@')
  return (
    <>
      {value.slice(0, at)}
      <wbr />
      {value.slice(at)}
    </>
  )
}

/**
 * El equipo como tabla, desde 768 px (FR-013), como el diseño.
 * @param {{
 *   members: import('../schemas/account.schema').TeamMember[],
 *   actions: import('./MemberActions').TeamActions,
 * }} props
 */
export function TeamTable({ members, actions }) {
  return (
    <div className="hidden rounded-card border border-line md:block">
      <table className="w-full table-fixed border-collapse text-left text-sm">
        <caption className="sr-only">Usuarios de tu equipo</caption>
        <colgroup>
          <col className="w-[20%]" />
          <col className="w-[28%]" />
          <col className="w-[17%]" />
          <col className="w-[22%]" />
          <col className="w-[13%]" />
        </colgroup>
        <thead className="bg-dropzone text-xs font-semibold text-ink-muted">
          <tr>
            <th scope="col" className="rounded-tl-card px-3.5 py-2.5">
              Nombre
            </th>
            <th scope="col" className="px-3 py-2.5">
              Email
            </th>
            <th scope="col" className="px-3 py-2.5">
              Rol
            </th>
            <th scope="col" className="px-3 py-2.5">
              Estado
            </th>
            <th scope="col" className="rounded-tr-card px-3 py-2.5">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <tr key={member.id} className="border-t border-line align-middle">
              <td className="px-3.5 py-2.5 font-semibold wrap-anywhere">
                {member.name}
                {member.isCurrentUser && <span className="font-normal text-ink-muted"> (vos)</span>}
              </td>
              <td className="px-3 py-2.5 wrap-anywhere text-ink-label">
                <Email value={member.email} />
              </td>
              <td className="px-3 py-2.5">
                <MemberRole member={member} actions={actions} isFullWidth />
              </td>
              <td className="px-3 py-2.5">
                <MemberStatusLabel status={member.status} />
              </td>
              <td className="py-1 pr-3 pl-2">
                <MemberActions member={member} actions={actions} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
