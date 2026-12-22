/**
 * De dónde vino la reserva, sin decir si otra venta vino de otro afiliado (FR-008).
 * @param {{ isAttributed: boolean }} props
 */
export function OriginLabel({ isAttributed }) {
  return (
    <span className="inline-block rounded-xl bg-track px-2 py-0.5 text-xs font-semibold text-ink-label whitespace-nowrap md:max-lg:whitespace-normal">
      {isAttributed ? 'Vía tu link' : 'Venta del evento'}
    </span>
  )
}
