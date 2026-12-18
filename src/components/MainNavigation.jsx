import { NavLink } from 'react-router'

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action'

/**
 * Estilos por variante. La sección actual se distingue por algo más que el color: un fondo en el
 * encabezado y una raya arriba en la barra inferior (FR-029).
 */
const VARIANTS = {
  header: {
    list: 'flex items-center gap-1',
    link: (isActive) =>
      `flex min-h-11 items-center rounded-lg px-3 text-15 font-semibold whitespace-nowrap ${isActive ? 'bg-nav-active text-ink' : 'text-ink-note hover:text-ink'}`,
  },
  bottom: {
    list: 'grid auto-cols-fr grid-flow-col',
    link: (isActive) =>
      `flex min-h-14 items-center justify-center border-t-2 text-xs font-bold ${isActive ? 'border-action text-action' : 'border-transparent text-ink-muted'}`,
  },
}

/**
 * Navegación principal del portal (FR-023, FR-024). `NavLink` marca la sección actual con
 * `aria-current="page"`.
 * @param {{
 *   sections: { path: string, label: string }[],
 *   variant: 'header' | 'bottom',
 * }} props
 */
export function MainNavigation({ sections, variant }) {
  const styles = VARIANTS[variant]

  return (
    <nav aria-label="Secciones">
      <ul className={styles.list}>
        {sections.map(({ path, label }) => (
          <li key={path}>
            <NavLink to={path} className={({ isActive }) => `${styles.link(isActive)} ${FOCUS_RING}`}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
