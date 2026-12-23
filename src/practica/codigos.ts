import {
  describirGrupo,
  elegirGrupo,
  filaDeTablaA,
  type GrupoNormativo,
  type Variable,
} from '../motor'
import type { Persona } from './tipos'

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
  const celda = filaDeTablaA(grupo, variable)?.find(
    ({ rango }) => rango && valor >= rango.min && (rango.max === null || valor <= rango.max),
  )
  return celda?.codigo ?? null
}

export function nombrarGrupo(persona: Persona): string {
  return describirGrupo(grupoDe(persona))
}
