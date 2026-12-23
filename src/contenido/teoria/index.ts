import type { Capitulo, Leccion } from '../tipos'
import { CAPITULO_1 } from './capitulo1'
import { CAPITULO_2 } from './capitulo2'
import { CAPITULO_3 } from './capitulo3'
import { CAPITULO_4 } from './capitulo4'

export const CAPITULOS: readonly Capitulo[] = [CAPITULO_1, CAPITULO_2, CAPITULO_3, CAPITULO_4]

export interface LeccionSituada {
  capitulo: Capitulo
  leccion: Leccion
}

/** Todas seguidas, en el orden del manual. */
export const LECCIONES: readonly LeccionSituada[] = CAPITULOS.flatMap((capitulo) =>
  capitulo.lecciones.map((leccion) => ({ capitulo, leccion })),
)

export const leccionDe = (id: string | undefined): LeccionSituada | undefined =>
  LECCIONES.find(({ leccion }) => leccion.id === id)

export const rutaDeLeccion = (id: string) => `/aprender/teoria/${id}`
