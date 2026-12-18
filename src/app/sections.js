/**
 * @typedef {object} PortalSection
 * @property {string} path
 * @property {string} label Nombre en el encabezado.
 * @property {string} mobileLabel Nombre en la barra inferior del celular.
 * @property {(access: import('@/features/auth/schemas/affiliate-access.schema').AffiliateAccess) => boolean} isEnabled
 */

/**
 * Secciones del portal, en el orden de la navegación (contracts/routes.md). Qué se habilita lo
 * decide Seeker en la configuración del afiliado; Mi panel y Ventas están siempre.
 * @type {PortalSection[]}
 */
export const PORTAL_SECTIONS = [
  { path: '/panel', label: 'Mi panel', mobileLabel: 'Panel', isEnabled: () => true },
  // Comparte links y tiene la sección habilitada: Seeker maneja las dos cosas por separado (spec 004 FR-001).
  {
    path: '/mis-links',
    label: 'Mis links',
    mobileLabel: 'Links',
    isEnabled: (access) => access.sharesLinks && access.sections.links,
  },
  { path: '/ventas', label: 'Ventas', mobileLabel: 'Ventas', isEnabled: () => true },
  { path: '/pagos', label: 'Pagos', mobileLabel: 'Pagos', isEnabled: (access) => access.sections.payments },
]
