import { MainNavigation } from '@/components/MainNavigation'
import { useAffiliateAccess } from '@/features/auth/hooks/useAffiliateAccess'
import { usePaymentsAttention } from '@/features/payments/hooks/usePaymentsAttention'
import { PORTAL_SECTIONS } from '@/app/sections'

/**
 * Navegación con las secciones que el afiliado elegido tiene habilitadas. Mientras carga la
 * configuración, o si falló, no muestra nada (contracts/routes.md, regla 1). "Pagos" lleva un punto
 * cuando hay algo para hacer o un pago nuevo (spec 007 FR-033).
 * @param {{ variant: 'header' | 'bottom' }} props
 */
export function CurrentNavigation({ variant }) {
  const { data: access } = useAffiliateAccess()
  const hasPaymentsAttention = usePaymentsAttention(access?.affiliate.id, Boolean(access?.sections.payments))
  if (!access) return null

  const sections = PORTAL_SECTIONS.filter(
    (section) => section.isEnabled(access) && (variant !== 'bottom' || section.isInBottomNav !== false),
  ).map(
    ({ path, label, mobileLabel }) => ({
      path,
      label: variant === 'bottom' ? mobileLabel : label,
      attentionLabel: path === '/pagos' && hasPaymentsAttention ? 'Pagos, tenés novedades' : undefined,
    }),
  )

  return <MainNavigation sections={sections} variant={variant} />
}
