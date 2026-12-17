const TONES = {
  light: { brand: 'text-brand', suffix: 'text-ink-muted' },
  dark: { brand: 'text-white', suffix: 'text-brand-soft' },
}

const SIZES = {
  sm: { brand: 'text-2xl', suffix: 'text-base' },
  md: { brand: 'text-28', suffix: 'text-lg' },
}

/**
 * @param {{ tone?: 'light' | 'dark', size?: 'sm' | 'md' }} props `tone` es el del fondo sobre el
 *   que se muestra; `sm` es el tamaño del encabezado.
 */
export function Logo({ tone = 'light', size = 'md' }) {
  const { brand, suffix } = TONES[tone]
  const sizes = SIZES[size]

  return (
    <p className="flex items-baseline gap-1.5">
      <span className={`${sizes.brand} leading-tight font-bold ${brand}`}>Seeker</span>
      <span className={`${sizes.suffix} leading-tight font-semibold ${suffix}`}>partners</span>
    </p>
  )
}
