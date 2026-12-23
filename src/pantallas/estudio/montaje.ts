import type { ReactNode } from 'react'
import type { IdSubprueba } from '../../contenido/tipos'
import type { FilaDeMarcas, Renglon } from '../../practica/cartas/marcas'
import type { DatosDelCaso, Paso, Puntuacion } from '../../practica/tipos'

export interface Vista {
  paso: number
  /**
   * Hasta dónde se ve anotado. En la práctica guiada la hoja no se llena hasta que se
   * responde: primero las marcas de la fila y después la clase de error.
   */
  anotado: 'antes' | 'sin-clase' | 'todo'
  /** Las marcas que se están poniendo en la fila de la carta actual. */
  borrador?: FilaDeMarcas | undefined
}

/** Un caso listo para verse: sus pasos y cómo quedan la mesa y la hoja en cada uno. */
export interface Montaje {
  subprueba: IdSubprueba
  caso: DatosDelCaso
  pasos: readonly Paso<unknown>[]
  dibujar: (vista: Vista) => { mesa: ReactNode; hoja: ReactNode; segundo: number | null }
  /** Lo que pasa a la hoja de resumen, calculado con el motor. */
  puntuaciones: readonly Puntuacion[]
  /** Si en la ficha el ejemplo se entiende mejor viendo también la mesa. */
  mesaEnFicha?: true
  /** El ensayo de una carta, para corregir sus marcas. Solo en Clasificación de cartas. */
  renglonDe?: (ensayo: number) => Renglon
}
