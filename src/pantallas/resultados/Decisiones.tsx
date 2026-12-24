import type { DecisionPendiente, DecisionTomada, Eleccion } from '../../motor'
import { Decision } from '../../ui/Decision'
import { contar } from '../../ui/textos'

/** Lo que las tablas no resuelven solas: erratas, celdas en blanco y medios exactos. */
export function Decisiones({
  decisiones,
  pendientes,
  alElegir,
}: {
  decisiones: readonly (DecisionPendiente | DecisionTomada)[]
  pendientes: number
  /** `null` si la evaluación está cerrada. */
  alElegir: ((id: string, eleccion: Eleccion | null) => void) | null
}) {
  return (
    <section className="seccion" aria-labelledby="titulo-decisiones">
      <h2 id="titulo-decisiones">
        {pendientes > 0
          ? `${pendientes === 1 ? 'Falta' : 'Faltan'} ${contar(pendientes, 'decisión tuya', 'decisiones tuyas')}`
          : 'Lo que decidiste'}
      </h2>
      <div className="decisiones">
        {decisiones.map((decision) => (
          <Decision
            key={decision.id}
            decision={decision}
            alElegir={alElegir && ((eleccion) => alElegir(decision.id, eleccion))}
          />
        ))}
      </div>
    </section>
  )
}
