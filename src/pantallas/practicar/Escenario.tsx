import type { ReactNode } from 'react'
import { escribirReloj } from '../../ui/textos'

/**
 * La mesa a la izquierda y la hoja de registro a la derecha, como al aplicar. Cada lado crece por
 * su cuenta: así lo que se decide queda pegado a lo que se mira.
 */
export function Escenario({
  donde,
  titulo,
  segundo,
  mesa,
  hoja,
  bajoMesa,
  bajoHoja,
  decide = Boolean(bajoMesa),
  children,
}: {
  donde: string
  titulo?: string
  segundo: number | null
  /** `null` si ya no hay nada que mirar en ella: la hoja se queda con todo el ancho. */
  mesa: ReactNode
  hoja: ReactNode
  bajoMesa?: ReactNode
  bajoHoja?: ReactNode
  /** Si hay una pregunta que contestar: la mesa cede alto. */
  decide?: boolean
  /** Lo que ocupa todo el ancho, debajo. */
  children?: ReactNode
}) {
  return (
    <div
      className="escenario"
      data-decide={decide || undefined}
      data-sin-mesa={(mesa === null && !bajoMesa) || undefined}
    >
      <div className="lado">
        <section className="mesa" aria-label="La mesa">
          <header>
            <p>
              <span className="secundario">{donde}</span> <strong>{titulo}</strong>
            </p>
            {segundo !== null && (
              <p className="reloj">
                <span className="solo-lector">Cronómetro: </span>
                {escribirReloj(segundo)}
              </p>
            )}
          </header>
          {mesa !== null && <div className="lienzo">{mesa}</div>}
        </section>
        {bajoMesa}
      </div>
      <div className="lado">
        <section className="protocolo" aria-label="El protocolo">
          {hoja}
        </section>
        {bajoHoja}
      </div>
      {children}
    </div>
  )
}
