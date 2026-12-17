import { ROLE_LABELS } from '@/config/roles'
import { getProfileName } from './profile-name'

/**
 * Lista de afiliados para elegir con cuál trabajar.
 * @param {{
 *   userName: string,
 *   memberships: import('../schemas/auth.schema').Membership[],
 *   onSelect: (affiliateId: string) => void,
 * }} props
 */
export function AffiliateList({ userName, memberships, onSelect }) {
  return (
    <ul className="flex flex-col gap-4">
      {memberships.map(({ affiliateId, affiliateName, role }) => (
        <li key={affiliateId}>
          <button
            type="button"
            onClick={() => onSelect(affiliateId)}
            className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 rounded-button border border-line-field bg-white px-3 py-3 text-left transition-colors hover:border-action hover:bg-dropzone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
          >
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-sm leading-tight font-semibold wrap-anywhere">
                {getProfileName(userName, affiliateName)}
              </span>
              <span className="text-xs leading-tight font-medium text-ink-muted">
                {ROLE_LABELS[role]}
              </span>
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6 shrink-0"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  )
}
