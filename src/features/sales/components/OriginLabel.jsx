const TEXTS = { links: 'Vía tu link', event: 'Venta del evento' }

/**
 * De dónde vino la reserva, sin decir si otra venta vino de otro afiliado (FR-008).
 * @param {{ origin: 'links' | 'event' }} props
 */
export function OriginLabel({ origin }) {
  return (
    <span className="inline-block rounded-xl bg-track px-2 py-0.5 text-xs font-semibold text-ink-label whitespace-nowrap md:max-lg:whitespace-normal">
      {TEXTS[origin]}
    </span>
  )
}
