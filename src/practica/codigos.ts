import {
  describirGrupo,
  elegirGrupo,
  esOrdenamiento,
  filaDeTablaA,
  redondear,
  variablesDelGrupo,
  type GrupoNormativo,
  type Variable,
} from '../motor'
import type { Totales } from './reto'
import type { Persona, Puntuacion } from './tipos'

/** El grupo de una persona ficticia: todas se inventan con baremo. */
export function grupoDe({ edad, escolaridad }: Pick<Persona, 'edad' | 'escolaridad'>): GrupoNormativo {
  const seleccion = elegirGrupo(edad, escolaridad)
  if (seleccion.tipo !== 'con-baremo') throw new Error(`Sin baremo para ${edad} años`)
  return seleccion.grupo
}

/** Las naturales directas entran en la suma del área sin pasar por la tabla A. */
export const seSumaTalCual = (grupo: GrupoNormativo, variable: Variable) =>
  filaDeTablaA(grupo, variable) === null

/** Código de un valor en la tabla A del grupo. `null` si ninguna celda lo incluye. */
export function codigoDe(grupo: GrupoNormativo, variable: Variable, valor: number): number | null {
  // Una lista no lograda en cinco ensayos puntúa 0 y su código es 0, sin pasar por la tabla.
  if (esOrdenamiento(variable) && valor === 0) return 0
  const celda = filaDeTablaA(grupo, variable)?.find(
    ({ rango }) => rango && valor >= rango.min && (rango.max === null || valor <= rango.max),
  )
  return celda?.codigo ?? null
}

/** «código 4», «código 4 o 5», o «sin código» si la tabla no tiene celda para ese valor. */
export function nombrarCodigos(
  grupo: GrupoNormativo,
  variable: Variable,
  valores: readonly number[],
): string {
  const codigos = valores.map((valor) => codigoDe(grupo, variable, valor))
  return codigos.includes(null) ? 'sin código' : `código ${codigos.join(' o ')}`
}

export function nombrarGrupo(persona: Persona): string {
  return describirGrupo(grupoDe(persona))
}

/** Los naturales que pueden pasar a la hoja de resumen: dos si acaba en 0.5 exacto. */
export function valoresDeResumen(valor: number): number[] {
  const redondo = redondear(valor, null)
  return redondo === null ? [Math.floor(valor), Math.ceil(valor)] : [redondo]
}

/** Un total de la hoja de registro que pasa a la hoja de resumen. */
export interface FilaDeResumen {
  variable: Variable
  rotulo: string
  /** Su nombre entre los totales de la hoja. */
  clave: string
}

/** Las puntuaciones que entran en las sumas del grupo de la persona. Sin valor si falta el total. */
export function puntuacionesDe(
  persona: Persona,
  filas: readonly FilaDeResumen[],
  totales: Totales,
): Puntuacion[] {
  const suyas = new Set(variablesDelGrupo(grupoDe(persona)).map(({ variable }) => variable))
  return filas
    .filter(({ variable }) => suyas.has(variable))
    .map(({ variable, rotulo, clave }) => {
      const total = totales[clave] ?? null
      return { variable, rotulo, valores: total === null ? [] : valoresDeResumen(total) }
    })
}
