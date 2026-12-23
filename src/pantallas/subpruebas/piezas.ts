import type { ComponentType } from 'react'

export interface PropsDeMesa<C, M> {
  caso: C
  mesa: M
}

export interface PropsDeHoja<C, M, H> {
  caso: C
  hoja: H
  /** Solo en el reto: la hoja se puede escribir. */
  alAnotar?: (hoja: H) => void
  /** Lo que está pasando, mientras la persona trabaja. */
  mesa?: M | null
  /** La persona ya terminó y se está calificando. */
  calificando?: boolean
}

/** Cómo se dibujan la mesa y la hoja de una subprueba. */
export interface Piezas<C, M, H> {
  Mesa: ComponentType<PropsDeMesa<C, M>>
  Hoja: ComponentType<PropsDeHoja<C, M, H>>
  /** Si en la ficha el ejemplo se entiende mejor viendo también la mesa. */
  mesaEnFicha?: true
  /** Si al calificar ya no se puede corregir lo anotado: cada ensayo se cerró al terminarlo. */
  seCierra?: true
}
