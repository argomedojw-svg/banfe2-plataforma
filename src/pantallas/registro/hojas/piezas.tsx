import type { ReactNode } from 'react'
import type { IdSubprueba } from '../../../contenido/tipos'
import type { Corte, Hojas } from '../../../detalle/hojas'
import type { Variable } from '../../../motor'

export interface PropsDeHoja<K extends IdSubprueba> {
  hoja: Hojas[K]
  alAnotar: (hoja: Hojas[K]) => void
  /** La evaluación está cerrada: la hoja se lee, pero no se escribe. */
  cerrada: boolean
  edad: number
  /** Si el grupo pide esta puntuación. */
  pide: (variable: Variable) => boolean
}

/** Lo que solo hace falta para escribir. Con la evaluación cerrada no se ve. */
export const ParaAnotar = ({ children }: { children: ReactNode }) => (
  <div className="para-anotar">{children}</div>
)

/** Un conteo. En blanco vale 0, como en el papel. */
export function Conteo({
  rotulo,
  valor,
  alCambiar,
}: {
  rotulo: string
  valor: number
  alCambiar: (valor: number) => void
}) {
  return (
    <input
      className="entrada"
      aria-label={rotulo}
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      value={valor === 0 ? '' : valor}
      onChange={({ target }) => alCambiar(Number(target.value.replace(/\D/g, '').slice(0, 3)))}
    />
  )
}

/** Un botón que se queda pulsado, dentro de un grupo donde se elige uno. */
export function Opcion({
  elegida,
  alElegir,
  children,
}: {
  elegida: boolean
  alElegir: () => void
  children: ReactNode
}) {
  return (
    <button type="button" className="boton boton-chico" aria-pressed={elegida} onClick={alElegir}>
      {children}
    </button>
  )
}

/** Si una tarea se corta por tiempo, qué se registra: el manual no lo indica y se pregunta. */
export function CortePorTiempo({
  de,
  corte,
  alCambiar,
}: {
  /** De qué tarea, para quien no ve la hoja: «3 discos». */
  de: string
  corte: Corte
  alCambiar: (corte: Corte) => void
}) {
  return (
    <div className="corte-por-tiempo">
      <Opcion
        elegida={corte !== null}
        alElegir={() => alCambiar(corte === null ? 'por-decidir' : null)}
      >
        No terminó
        <span className="solo-lector">: {de}</span>
      </Opcion>
      {corte !== null && (
        <div
          className={`decision ${corte === 'por-decidir' ? 'decision-pendiente' : ''}`}
          role="group"
          aria-label={`Qué se registra: ${de}`}
        >
          <p>
            <strong>Se cortó por tiempo.</strong> El manual no indica qué se registra en ese caso.
          </p>
          <div className="botones">
            <Opcion elegida={corte === 'logrado'} alElegir={() => alCambiar('logrado')}>
              Contar lo que logró
            </Opcion>
            <Opcion elegida={corte === 'sin-dato'} alElegir={() => alCambiar('sin-dato')}>
              Dejarla sin dato
            </Opcion>
          </div>
        </div>
      )}
    </div>
  )
}
