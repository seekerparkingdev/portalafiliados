import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ROLE_LABELS } from '@/config/roles'
import { getInitials, getProfileName } from './profile-name'

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action'

// Los perfiles alternan estos colores para distinguirse en la lista.
const PROFILE_TONES = ['bg-avatar text-action', 'bg-avatar-alt text-avatar-alt-ink']

/**
 * Menú de la cuenta: perfil actual, cambio de afiliado (si hay más de uno) y cierre de sesión. Con
 * `accountLink`, un enlace debajo del perfil solo en el celular (spec 008 D13).
 * @param {{
 *   user: import('../schemas/auth.schema').User,
 *   selectedAffiliateId: string,
 *   onSelectAffiliate: (affiliateId: string) => void,
 *   onLogout: () => void,
 *   accountLink?: { to: string, label: string },
 * }} props
 */
export function AccountMenu({
  user,
  selectedAffiliateId,
  onSelectAffiliate,
  onLogout,
  accountLink,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)
  const triggerRef = useRef(null)
  const menuId = useId()
  const listTitleId = useId()

  useEffect(() => {
    if (!isOpen) return undefined
    const closeFromOutside = ({ target }) => {
      if (!containerRef.current?.contains(target)) setIsOpen(false)
    }
    // En todo el documento: al hacer clic en un texto del menú, el foco queda fuera de él.
    const closeOnEscape = ({ key }) => {
      if (key !== 'Escape') return
      setIsOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeFromOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeFromOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  const current = user.memberships.find(({ affiliateId }) => affiliateId === selectedAffiliateId)
  if (!current) return null

  const initials = getInitials(user.name)
  const currentName = getProfileName(user.name, current.affiliateName)

  const handleBlur = ({ relatedTarget }) => {
    if (relatedTarget && !containerRef.current?.contains(relatedTarget)) setIsOpen(false)
  }

  const handleSelect = (affiliateId) => {
    setIsOpen(false)
    triggerRef.current?.focus()
    if (affiliateId !== selectedAffiliateId) onSelectAffiliate(affiliateId)
  }

  return (
    <div ref={containerRef} onBlur={handleBlur} className="min-w-0 sm:relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-field ${FOCUS_RING}`}
      >
        <span
          aria-hidden="true"
          className="flex size-8.5 shrink-0 items-center justify-center rounded-full bg-avatar-soft text-sm font-bold text-action"
        >
          {initials}
        </span>
        <span className="truncate text-13 font-semibold">{currentName}</span>
        <span aria-hidden="true" className="text-10">
          ▾
        </span>
      </button>

      {isOpen && (
        <div
          id={menuId}
          className="absolute inset-x-4 top-full z-10 flex flex-col gap-2.5 rounded-card border border-line-field bg-white px-4 py-3.5 sm:inset-x-auto sm:right-0 sm:mt-1 sm:w-75"
        >
          <div className="flex items-center gap-2 border-b border-line-field pb-1">
            <span
              aria-hidden="true"
              className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-bold text-action"
            >
              {initials}
            </span>
            <div className="min-w-0">
              <p className="text-sm leading-tight font-bold wrap-anywhere">{currentName}</p>
              <p className="text-10 font-medium text-ink-muted">{ROLE_LABELS[current.role]}</p>
            </div>
          </div>

          {accountLink && (
            <Link
              to={accountLink.to}
              onClick={() => setIsOpen(false)}
              className={`-my-1 flex min-h-11 items-center border-b border-line-field text-13 font-semibold text-action md:hidden ${FOCUS_RING}`}
            >
              {accountLink.label}
            </Link>
          )}

          {user.memberships.length > 1 && (
            <div className="flex flex-col gap-3 border-b border-line-field pb-1">
              <p id={listTitleId} className="text-xs leading-tight font-semibold text-ink-muted">
                Otros perfiles de afiliado
              </p>
              <ul aria-labelledby={listTitleId} className="max-h-64 overflow-y-auto">
                {user.memberships.map(({ affiliateId, affiliateName, role }, index) => {
                  const isCurrent = affiliateId === selectedAffiliateId
                  return (
                    <li key={affiliateId}>
                      <button
                        type="button"
                        aria-current={isCurrent || undefined}
                        onClick={() => handleSelect(affiliateId)}
                        className={`flex min-h-8 w-full cursor-pointer items-center gap-2 rounded-xs px-1 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action ${isCurrent ? 'bg-line-field/35' : 'hover:bg-dropzone'}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full text-avatar-sm font-bold ${PROFILE_TONES[index % PROFILE_TONES.length]}`}
                        >
                          {initials}
                        </span>
                        <span className="min-w-0 flex-1 text-xs leading-tight font-medium wrap-anywhere">
                          {getProfileName(user.name, affiliateName)}{' '}
                          <span className="text-10 text-ink-muted">· {ROLE_LABELS[role]}</span>
                        </span>
                        {isCurrent && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-4 shrink-0 text-action"
                          >
                            <path d="M13.33 4 6 11.33 2.67 8" />
                          </svg>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <button
            type="button"
            onClick={onLogout}
            className={`w-full cursor-pointer rounded-field py-1 text-left text-10 font-medium text-ink-muted hover:underline ${FOCUS_RING}`}
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
