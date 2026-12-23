export interface PalabraDeFluidez {
  /** Lo que se oyó: «me baño», «hacer la tarea». */
  dicha: string
  /** El verbo que hay en ella, en infinitivo. `null` si no es un verbo. */
  verbo: string | null
}

export type ClaseDeVerbo =
  | 'acierto'
  | 'perseveración'
  | 'intrusión'
  /** Un verbo conjugado o con contexto, desde los 10 años: el manual no lo clasifica. */
  | 'sin regla'

/** Hasta esta edad valen los verbos con contexto o conjugados (cap. 4, «Fluidez verbal»). */
export const EDAD_CON_CONTEXTO = 9

/** Un minuto, con cualquier edad. */
export const LIMITE_DE_FLUIDEZ = 60

/** Las líneas numeradas que trae el protocolo. */
export const LINEAS_DE_FLUIDEZ = 40

/**
 * Clasifica lo que dijo en el minuto. La primera vez que aparece un verbo es un acierto y cada una
 * de las siguientes, una perseveración, aunque cambie la forma: «correr» y «corriendo».
 */
export function clasificarFluidez(
  palabras: readonly PalabraDeFluidez[],
  edad: number,
): ClaseDeVerbo[] {
  const dichos = new Set<string>()
  return palabras.map(({ dicha, verbo }) => {
    if (verbo === null) return 'intrusión'
    if (dichos.has(verbo)) return 'perseveración'
    dichos.add(verbo)
    return dicha === verbo || edad <= EDAD_CON_CONTEXTO ? 'acierto' : 'sin regla'
  })
}

export interface CalificacionFluidez {
  aciertos: number
  perseveraciones: number
  intrusiones: number
}

export function contarFluidez(clases: readonly (ClaseDeVerbo | null)[]): CalificacionFluidez {
  const cuantas = (clase: ClaseDeVerbo) => clases.filter((una) => una === clase).length
  return {
    aciertos: cuantas('acierto'),
    perseveraciones: cuantas('perseveración'),
    intrusiones: cuantas('intrusión'),
  }
}
