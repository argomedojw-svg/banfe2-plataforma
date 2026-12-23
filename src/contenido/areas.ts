import { NOMBRE_COLUMNA, VARIABLES, type Area as IdArea, type Seccion, type Variable } from '../motor'
import { conMinuscula } from '../ui/textos'
import { subpruebaDe } from './fichas'
import type { Fuente, IdSubprueba } from './tipos'

export type { IdArea }

export interface Area {
  id: IdArea
  nombre: string
  /** Apartados de la hoja de resumen que se suman en ella. */
  secciones: readonly Seccion[]
  evalua: string
}

export const FUENTE_DE_AREAS: Fuente = { obra: 'manual', capitulo: 2, seccion: 'Estructura' }

/** En el orden de la hoja de resumen. */
export const AREAS: readonly Area[] = [
  {
    id: 'OM',
    nombre: NOMBRE_COLUMNA.OM,
    secciones: ['OM'],
    evalua: 'Frenar una respuesta automática, respetar límites y reglas, y evitar el riesgo.',
  },
  {
    id: 'PFA',
    nombre: NOMBRE_COLUMNA.PFA,
    secciones: ['PFA'],
    evalua: 'Pensar en abstracto, entender el sentido figurado y juzgar la propia memoria.',
  },
  {
    id: 'DL',
    nombre: NOMBRE_COLUMNA.DL,
    secciones: ['MT', 'FE'],
    evalua:
      'Retener y ordenar información mientras se usa, planear, cambiar de criterio y producir con fluidez.',
  },
]

export interface PuntuacionDeSubprueba {
  variable: Variable
  /** Con el nombre de su tarea, si la subprueba tiene varias: «Lista 1: n.º de ensayo». */
  rotulo: string
}

export const puntuacionesDe = (subprueba: IdSubprueba): PuntuacionDeSubprueba[] =>
  subpruebaDe(subprueba).tareas.flatMap(({ nombre, puntuaciones }) =>
    puntuaciones.map(({ variable, rotulo }) => ({
      variable,
      rotulo: nombre ? `${nombre}: ${conMinuscula(rotulo)}` : rotulo,
    })),
  )

/** Las puntuaciones de una subprueba que se suman en un área. */
export const puntuacionesEn = (subprueba: IdSubprueba, { secciones }: Area) =>
  puntuacionesDe(subprueba).filter(({ variable }) => secciones.includes(VARIABLES[variable].seccion))

export const areasDe = (subprueba: IdSubprueba): Area[] =>
  AREAS.filter((area) => puntuacionesEn(subprueba, area).length > 0)
