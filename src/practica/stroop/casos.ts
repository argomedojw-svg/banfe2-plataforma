import {
  FILAS_STROOP,
  marcarStroop,
  MAXIMO_STROOP,
  palabrasStroop,
  respuestaStroop,
  type FormaStroop,
  type MarcaStroop,
} from '../../motor'
import type { DatosDelCaso } from '../tipos'

export interface CasoDeStroop extends DatosDelCaso {
  forma: FormaStroop
  /** Lo que no dijo como debía, por número de palabra. `null`: se la saltó. */
  desvios: Readonly<Record<number, string | null>>
  /** Segundos que tarda en leer una palabra y en nombrar un color. */
  ritmo: { palabra: number; color: number }
}

/** Cinco minutos, con cualquier edad (cap. 4, las dos formas). */
export const LIMITE_DE_STROOP = 300

/** La palabra 1 es la primera de la primera columna: se leen de arriba abajo. */
export const indiceDe = (columna: number, fila: number) => (columna - 1) * FILAS_STROOP + fila - 1

export const lugarDe = (indice: number) => ({
  columna: Math.floor(indice / FILAS_STROOP) + 1,
  fila: (indice % FILAS_STROOP) + 1,
})

const FILAS = Array.from({ length: FILAS_STROOP }, (_, i) => i + 1)

/** «10.1»: columna 10, fila 1. Un número entero es la columna completa. */
export function leerDesvios(
  dichos: Readonly<Record<string, string | null>>,
  /** Lo que se leyó tal como está escrito, donde había que decir el color. */
  { forma, leidas = [] }: { forma: FormaStroop; leidas?: readonly number[] },
): CasoDeStroop['desvios'] {
  const palabras = palabrasStroop(forma)
  const sueltos = Object.entries(dichos).flatMap(([lugar, dicho]) => {
    const [columna, fila] = lugar.split('.').map(Number)
    const filas = fila === undefined ? FILAS : [fila]
    return filas.map((una) => [indiceDe(columna!, una), dicho] as const)
  })
  const enteras = leidas.flatMap((columna) =>
    FILAS.map((fila) => {
      const indice = indiceDe(columna, fila)
      return [indice, palabras[indice]!.palabra] as const
    }),
  )
  return Object.fromEntries([...sueltos, ...enteras])
}

export function dichoEn({ forma, desvios }: CasoDeStroop, indice: number): string | null {
  const desvio = desvios[indice]
  return desvio === undefined ? respuestaStroop(palabrasStroop(forma)[indice]!) : desvio
}

/** Nombres de aquí para dos de los colores de la lámina. */
const DE_AQUI: Readonly<Record<string, string>> = { marrón: 'café', rosado: 'rosa' }

/** Si nombró bien el color, pero con otra palabra. */
export const conOtroNombre = (dicho: string | null) => dicho !== null && dicho in DE_AQUI

/** Una equivocación que corrigió a mitad de la palabra: «ro-verde». */
export const esParcial = (dicho: string | null) => dicho !== null && dicho.includes('-')

export function marcaEn(caso: CasoDeStroop, indice: number): MarcaStroop | null {
  const dicho = dichoEn(caso, indice)
  const palabra = palabrasStroop(caso.forma)[indice]!
  // Otro nombre vale para el color de la tinta, no para una palabra que había que leer.
  const equivale = palabra.pideColor && dicho !== null ? (DE_AQUI[dicho] ?? dicho) : dicho
  return marcarStroop(palabra, equivale)
}

export function marcasDe(caso: CasoDeStroop, hasta = MAXIMO_STROOP): Record<number, MarcaStroop> {
  return Object.fromEntries(
    Array.from({ length: hasta }, (_, i) => i).flatMap((i) => {
      const marca = marcaEn(caso, i)
      return marca ? [[i, marca]] : []
    }),
  )
}

/** Antes de la primera palabra, y lo que cuesta rectificar a mitad de una. */
const ANTES = 1.2
const RECTIFICAR = 0.9

/** El segundo en que dice cada palabra, y al final el segundo en que termina. */
export function tiemposDe(caso: CasoDeStroop): number[] {
  const { forma, ritmo } = caso
  let segundo = ANTES
  const inicios = palabrasStroop(forma).map(({ pideColor }, i) => {
    const suyo = segundo
    const dicho = dichoEn(caso, i)
    if (dicho !== null) {
      // Quien lee donde había que nombrar tarda lo que se tarda en leer.
      segundo += pideColor && marcaEn(caso, i) !== 'error' ? ritmo.color : ritmo.palabra
      if (esParcial(dicho)) segundo += RECTIFICAR
    }
    return suyo
  })
  return [...inicios, segundo]
}

/** Los segundos que se anotan. */
export const duracionDe = (caso: CasoDeStroop): number => Math.round(tiemposDe(caso).at(-1)!)
