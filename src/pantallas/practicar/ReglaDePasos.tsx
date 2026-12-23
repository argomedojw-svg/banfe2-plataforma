import type { ReactNode } from 'react'

/** Una marca por paso, como en una regla: las largas son los momentos clave. */
export function ReglaDePasos({
  pasos,
  indice,
  children,
}: {
  /** Si cada paso es un momento clave. */
  pasos: readonly boolean[]
  indice: number
  children?: ReactNode
}) {
  return (
    <div className="regla-de-pasos">
      <span aria-hidden="true">
        {pasos.map((clave, i) => (
          <i
            key={i}
            data-clave={clave || undefined}
            data-hecho={i < indice || undefined}
            data-actual={i === indice || undefined}
          />
        ))}
      </span>
      {children}
    </div>
  )
}
