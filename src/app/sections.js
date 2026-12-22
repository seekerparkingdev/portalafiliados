/**
 * @typedef {object} PortalSection
 * @property {string} path
 * @property {string} label Nombre en el encabezado.
 * @property {string} mobileLabel Nombre en la barra inferior del celular.
 * @property {boolean} [isInBottomNav] `false`: solo en el encabezado, no en la barra inferior.
 * @property {(access: import('@/features/auth/schemas/affiliate-access.schema').AffiliateAccess) => boolean} isEnabled
 */

/**
 * Secciones del portal, en el orden de la navegación (contracts/routes.md). Qué se habilita lo
 * decide Seeker en la configuración del afiliado; Mi panel está siempre.
 * @type {PortalSection[]}
 */
export const PORTAL_SECTIONS = [
  { path: '/panel', label: 'Mi panel', mobileLabel: 'Panel', isEnabled: () => true },
  // Comparte links y tiene la sección habilitada: Seeker maneja las dos cosas por separado (spec 004 FR-001).
  {
    path: '/mis-links',
    label: 'Mis links',
    mobileLabel: 'Links',
    isEnabled: (access) => access.affiliate.shares_links && access.sections.links,
  },
  // Solo en el encabezado: en el celular se llega desde "Ver todos los eventos" de Mi panel (spec 005 FR-004).
  {
    path: '/eventos',
    label: 'Eventos',
    mobileLabel: 'Eventos',
    isInBottomNav: false,
    isEnabled: (access) => access.sections.events,
  },
  // Solo con «Detalle por reserva» (spec 006 FR-001).
  { path: '/ventas', label: 'Ventas', mobileLabel: 'Ventas', isEnabled: (access) => access.sections.reservation_detail },
  // Si no ve la comisión, solo para quien ve los datos para cobrar: Admin y Finanzas (spec 007 FR-001).
  {
    path: '/pagos',
    label: 'Pagos',
    mobileLabel: 'Pagos',
    isEnabled: (access) =>
      access.sections.payments && (access.commission_mode !== 'none' || access.sees_billing_data),
  },
  // Siempre: lo que se ve depende del rol. En el celular se llega desde el menú de la cuenta (spec 008 D1, D13).
  { path: '/cuenta', label: 'Cuenta', mobileLabel: 'Cuenta', isInBottomNav: false, isEnabled: () => true },
]
