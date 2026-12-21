import { useNavigate } from 'react-router'
import { AccountMenu } from '@/features/auth/components/AccountMenu'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { useMe } from '@/features/auth/hooks/useMe'
import { useSessionStore } from '@/lib/session-store'

/** En el celular, "Cuenta" no está en la barra inferior: se llega desde el menú (spec 008 D13). */
const ACCOUNT_LINK = { to: '/cuenta', label: 'Cuenta y equipo' }

/** Conecta el menú de la cuenta con la sesión. Vive en `app` porque los layouts no importan features. */
export function CurrentAccountMenu() {
  const navigate = useNavigate()
  const { data: affiliates } = useMe()
  const selectedAffiliateId = useSessionStore((state) => state.selectedAffiliateId)
  const selectAffiliate = useSessionStore((state) => state.selectAffiliate)
  const logout = useLogout()

  if (!affiliates || !selectedAffiliateId) return null

  const handleSelectAffiliate = (affiliateId) => {
    selectAffiliate(affiliateId)
    // La sección abierta puede no existir para el otro afiliado.
    navigate('/panel')
  }

  return (
    <AccountMenu
      affiliates={affiliates}
      selectedAffiliateId={selectedAffiliateId}
      onSelectAffiliate={handleSelectAffiliate}
      onLogout={() => logout.mutate()}
      accountLink={ACCOUNT_LINK}
    />
  )
}
