const TONES = {
  light: { brand: 'text-brand', suffix: 'text-ink-muted' },
  dark: { brand: 'text-white', suffix: 'text-brand-soft' },
}

/** @param {{ tone?: 'light' | 'dark' }} props Tono del fondo sobre el que se muestra. */
export function Logo({ tone = 'light' }) {
  const { brand, suffix } = TONES[tone]

  return (
    <p className="flex items-baseline gap-1.5">
      <span className={`text-28 leading-tight font-bold ${brand}`}>Seeker</span>
      <span className={`text-lg leading-tight font-semibold ${suffix}`}>partners</span>
    </p>
  )
}
