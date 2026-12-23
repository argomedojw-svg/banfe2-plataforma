/** Efecto Stroop: forma A (subprueba 8, lámina 4) y forma B (subprueba 15, lámina 5). */
const COLORES = ['rojo', 'café', 'azul', 'verde', 'negro', 'rosa'] as const
export type NombreDeColor = (typeof COLORES)[number]

export interface PalabraStroop {
  palabra: NombreDeColor
  tinta: NombreDeColor
  /** Hay que decir la tinta: subrayada en la forma A, en una columna de «color» en la B. */
  pideColor: boolean
}

export const COLUMNAS_STROOP = 14
export const FILAS_STROOP = 6
export const MAXIMO_STROOP = COLUMNAS_STROOP * FILAS_STROOP

/** «palabra/tinta», y «_» si está subrayada. Siete columnas arriba y siete abajo. */
const LAMINA_4 = [
  `rojo/verde  café/rojo   azul/azul   verde/café_ negro/azul  rosa/rosa   rojo/café_
   café/rosa   verde/azul_ café/café   rojo/negro  café/rosa_  negro/negro café/azul_
   verde/rojo_ rosa/café   rojo/rojo   azul/verde_ verde/rojo  café/café   verde/rojo
   azul/café   negro/verde_ verde/verde rosa/rojo  rojo/café_  azul/azul   negro/negro_
   negro/azul  rojo/negro  rosa/rosa   negro/rosa_ azul/verde  rojo/rojo   rosa/verde
   rosa/negro_ azul/rosa_  negro/negro café/azul   rosa/negro_ verde/verde azul/rosa_`,
  `azul/verde_ café/rojo   rojo/azul_  negro/negro rosa/verde_ azul/azul   café/rosa_
   café/rosa   verde/negro_ café/rosa  rosa/rosa   negro/café  café/café   verde/negro
   rojo/azul_  rosa/azul   verde/negro_ café/café  azul/rojo   rojo/rojo   rosa/azul_
   verde/rojo  negro/café_ azul/verde  rojo/rojo   café/rosa_  verde/verde negro/negro
   rosa/negro  rojo/verde_ negro/rojo_ azul/azul   verde/azul  rosa/rosa   rojo/verde_
   negro/café_ azul/rosa   rosa/café   verde/verde rojo/negro_ negro/negro azul/rojo_`,
]

const LAMINA_5 = [
  `rojo/rojo   café/rosa   azul/azul   verde/café  negro/negro azul/rosa   rojo/rojo
   café/café   verde/azul  café/café   rojo/negro  café/café   negro/verde café/café
   verde/verde rosa/café   rojo/rojo   azul/verde  verde/verde café/rojo   verde/verde
   azul/azul   negro/verde verde/verde rosa/rojo   rojo/rojo   rosa/azul   negro/negro
   negro/negro rojo/negro  rosa/rosa   negro/rosa  azul/azul   rojo/negro  rosa/rosa
   rosa/rosa   azul/rosa   negro/negro café/azul   rosa/rosa   verde/café  azul/azul`,
  `café/rojo   verde/verde negro/rosa  azul/azul   café/rosa   verde/verde azul/rojo
   verde/negro café/café   rosa/café   negro/negro verde/negro café/café   negro/verde
   rosa/azul   rosa/rosa   café/rojo   rosa/rosa   rosa/azul   rojo/rojo   café/azul
   negro/café  azul/azul   rojo/verde  café/café   negro/negro azul/azul   verde/rosa
   rojo/verde  negro/negro azul/negro  verde/verde rojo/verde  rosa/rosa   rosa/negro
   azul/rosa   rojo/rojo   verde/azul  rojo/rojo   azul/rojo   negro/negro negro/café`,
]

/** En la forma B, la primera columna se lee y después se alternan: la segunda es de «color». */
export const esColumnaDeColor = (columna: number) => columna % 2 === 1

/** De las filas impresas a las catorce columnas, en el orden en que se leen. */
function leerLamina(
  bandas: readonly string[],
  pideColor: (columna: number, subrayada: boolean) => boolean,
): readonly (readonly PalabraStroop[])[] {
  return bandas.flatMap((banda, i) => {
    const filas = banda.split('\n').map((fila) => fila.trim().split(/\s+/))
    return filas[0]!.map((_, j) =>
      filas.map((fila) => {
        const [palabra, tinta] = fila[j]!.replace('_', '').split('/') as [
          NombreDeColor,
          NombreDeColor,
        ]
        return { palabra, tinta, pideColor: pideColor(i * 7 + j, fila[j]!.endsWith('_')) }
      }),
    )
  })
}

/** Las catorce columnas de cada lámina, de seis palabras. */
export const LAMINAS_STROOP = {
  A: leerLamina(LAMINA_4, (_columna, subrayada) => subrayada),
  B: leerLamina(LAMINA_5, esColumnaDeColor),
} as const

export type FormaStroop = keyof typeof LAMINAS_STROOP

/** Las 84 palabras en el orden en que se leen: columna por columna, de arriba abajo. */
export const palabrasStroop = (forma: FormaStroop): readonly PalabraStroop[] =>
  LAMINAS_STROOP[forma].flat()

export const respuestaStroop = ({ palabra, tinta, pideColor }: PalabraStroop): NombreDeColor =>
  pideColor ? tinta : palabra

/** Lo que se marca junto a una palabra. Sin marca, la dijo bien. */
export type MarcaStroop = 'error' | 'omitida'

/**
 * Una equivocación parcial («ro-verde») cuenta como error aunque después rectifique, así que
 * solo vale lo dicho exactamente. `null` si no la leyó.
 */
export function marcarStroop(palabra: PalabraStroop, dicho: string | null): MarcaStroop | null {
  if (dicho === null) return 'omitida'
  return dicho === respuestaStroop(palabra) ? null : 'error'
}

export interface CalificacionStroop {
  aciertos: number
  /** Fallos donde había que decir el color. */
  erroresStroop: number
  /** Fallos donde había que leer. */
  erroresNoStroop: number
  /** Palabras que se saltó: ni aciertos ni errores. */
  omitidas: number
}

/** `marcas`, por el número de cada palabra en el orden de lectura, desde 0. */
export function calificarStroop(
  forma: FormaStroop,
  marcas: Readonly<Record<number, MarcaStroop>>,
): CalificacionStroop {
  const palabras = palabrasStroop(forma)
  const contar = (cumple: (palabra: PalabraStroop, marca: MarcaStroop | undefined) => boolean) =>
    palabras.filter((palabra, i) => cumple(palabra, marcas[i])).length
  return {
    aciertos: contar((_, marca) => marca === undefined),
    erroresStroop: contar(({ pideColor }, marca) => marca === 'error' && pideColor),
    erroresNoStroop: contar(({ pideColor }, marca) => marca === 'error' && !pideColor),
    omitidas: contar((_, marca) => marca === 'omitida'),
  }
}
