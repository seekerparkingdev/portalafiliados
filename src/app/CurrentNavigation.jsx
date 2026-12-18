import { MainNavigation } from '@/components/MainNavigation'
import { useAffiliateAccess } from '@/features/auth/hooks/useAffiliateAccess'
import { PORTAL_SECTIONS } from '@/app/sections'

/**
 * Navegación con las secciones que el afiliado elegido tiene habilitadas. Mientras carga la
 * configuración, o si falló, no muestra nada (contracts/routes.md, regla 1).
 * @param {{ variant: 'header' | 'bottom' }} props
 */
export function CurrentNavigation({ variant }) {
  const { data: access } = useAffiliateAccess()
  if (!access) return null

  const sections = PORTAL_SECTIONS.filter(
    (section) => section.isEnabled(access) && (variant !== 'bottom' || section.isInBottomNav !== false),
  ).map(
    ({ path, label, mobileLabel }) => ({ path, label: variant === 'bottom' ? mobileLabel : label }),
  )

  return <MainNavigation sections={sections} variant={variant} />
}
