/**
 * Título de cada paso. Recibe el foco al cambiar de paso, para que se anuncie.
 * @param {{
 *   title: string,
 *   description: string,
 *   ref?: import('react').Ref<HTMLHeadingElement>,
 * }} props
 */
export function StepHeading({ title, description, ref }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 ref={ref} tabIndex={-1} className="text-28 leading-tight font-bold outline-none">
        {title}
      </h2>
      <p className="text-15 leading-tight text-ink-muted">{description}</p>
    </div>
  )
}
